import { Request, Response } from 'express';
import prisma from '../prisma.js';
import { logActivity } from '../services/activityService.js';
import { notifyProjectMembers } from '../services/notificationService.js';
import { storageService } from '../services/storageService.js';
import { config } from '../config/env.js';

export async function getDocuments(req: Request, res: Response): Promise<void> {
  try {
    const { projectId } = req.params;
    const documents = await prisma.document.findMany({
      where: { projectId },
      include: {
        uploader: { select: { id: true, fullName: true, avatarUrl: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
    res.json({ documents });
  } catch (error: any) {
    res.status(500).json({ message: 'Failed to fetch documents' });
  }
}

export async function uploadDocument(req: Request, res: Response): Promise<void> {
  try {
    const { projectId } = req.params;
    const userId = req.user!.id;
    const file = req.file;
    const { title, category, version } = req.body;

    if (!file) {
      res.status(400).json({ message: 'No file uploaded.' });
      return;
    }

    const project = await prisma.project.findUnique({
      where: { id: projectId },
      select: { id: true, title: true },
    });

    if (!project) {
      res.status(404).json({ message: 'Project not found' });
      return;
    }

    // Save file using the persistent storage abstraction
    const stored = await storageService.uploadFile(file);

    const document = await prisma.document.create({
      data: {
        projectId,
        title: title || file.originalname,
        fileName: file.originalname,
        filePath: stored.filePath,
        fileSize: file.size,
        fileType: file.mimetype,
        category: category || 'Other',
        version: version ? parseInt(version, 10) : 1,
        uploaderId: userId,
      },
      include: {
        uploader: { select: { id: true, fullName: true, avatarUrl: true } },
      },
    });

    await logActivity({
      projectId,
      userId,
      action: 'DOCUMENT_UPLOADED',
      details: `${req.user!.fullName} uploaded document: ${document.title} (${document.category})`,
    });

    await notifyProjectMembers(
      projectId,
      userId,
      'DOCUMENT_UPLOADED',
      'New Document Uploaded 📄',
      `${req.user!.fullName} uploaded "${document.title}" in ${project.title}`,
      `/projects/${projectId}?tab=documents`
    );

    res.status(201).json({ message: 'Document uploaded successfully', document });
  } catch (error: any) {
    console.error('Error uploading document:', error);
    res.status(500).json({ message: 'Unable to upload document.' });
  }
}

export async function downloadDocument(req: Request, res: Response): Promise<void> {
  try {
    const { docId } = req.params;
    const userId = req.user!.id;

    const doc = await prisma.document.findUnique({
      where: { id: docId },
      include: {
        project: {
          include: {
            memberships: { where: { userId } },
          },
        },
      },
    });

    if (!doc) {
      res.status(404).json({ message: 'Document not found' });
      return;
    }

    // Verify user is a member of the project, creator, or verified admin
    const isMember = doc.project.creatorId === userId || doc.project.memberships.length > 0;
    const isAdmin = req.user!.role === 'ADMIN' && config.adminEmails.includes(req.user!.email.toLowerCase());

    if (!isMember && !isAdmin) {
      res.status(403).json({ message: 'You do not have permission to download documents from this project.' });
      return;
    }

    const download = await storageService.getDownload(doc.filePath);

    if (download.localPath) {
      res.download(download.localPath, doc.fileName);
      return;
    }

    if (download.stream) {
      res.setHeader('Content-Disposition', `attachment; filename="${encodeURIComponent(doc.fileName)}"`);
      res.setHeader('Content-Type', doc.fileType || 'application/octet-stream');
      download.stream.pipe(res);
      return;
    }

    if (download.buffer) {
      res.setHeader('Content-Disposition', `attachment; filename="${encodeURIComponent(doc.fileName)}"`);
      res.setHeader('Content-Type', doc.fileType || 'application/octet-stream');
      res.send(download.buffer);
      return;
    }

    res.status(404).json({ message: 'File could not be retrieved from storage.' });
  } catch (error: any) {
    console.error('Download error:', error);
    res.status(500).json({ message: 'Failed to download document' });
  }
}

export async function deleteDocument(req: Request, res: Response): Promise<void> {
  try {
    const { docId } = req.params;
    const userId = req.user!.id;

    const doc = await prisma.document.findUnique({
      where: { id: docId },
      include: {
        project: {
          include: {
            memberships: { where: { userId } },
          },
        },
      },
    });

    if (!doc) {
      res.status(404).json({ message: 'Document not found' });
      return;
    }

    const isUploader = doc.uploaderId === userId;
    const isLeader = doc.project.creatorId === userId || doc.project.memberships.some(m => m.role === 'LEADER');
    const isAdmin = req.user!.role === 'ADMIN' && config.adminEmails.includes(req.user!.email.toLowerCase());

    if (!isUploader && !isLeader && !isAdmin) {
      res.status(403).json({ message: 'You do not have permission to delete this document.' });
      return;
    }

    // Delete file using storage abstraction
    await storageService.deleteFile(doc.filePath);

    await prisma.document.delete({
      where: { id: docId },
    });

    await logActivity({
      projectId: doc.projectId,
      userId,
      action: 'DOCUMENT_DELETED',
      details: `${req.user!.fullName} deleted document: ${doc.title}`,
    });

    res.json({ message: 'Document deleted successfully' });
  } catch (error: any) {
    res.status(500).json({ message: 'Failed to delete document' });
  }
}

