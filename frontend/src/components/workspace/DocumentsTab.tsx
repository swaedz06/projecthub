import React, { useState } from 'react';
import {
  FileText,
  Upload,
  Download,
  Trash2,
  FileCode,
  FileArchive,
  FileCheck,
  Plus,
} from 'lucide-react';
import { Document, ProjectRole } from '../../types';
import { Badge } from '../common/Badge';
import { Button } from '../common/Button';
import { Modal } from '../common/Modal';
import { Input, Select } from '../common/Input';
import { EmptyState } from '../common/EmptyState';
import { useToast } from '../../contexts/ToastContext';
import { useAuth } from '../../contexts/AuthContext';
import api from '../../services/api';

interface DocumentsTabProps {
  projectId: string;
  documents: Document[];
  onDocumentsUpdated: (documents: Document[]) => void;
  currentUserRole?: ProjectRole;
}

const CATEGORIES = [
  'Proposal',
  'SRS',
  'Reports',
  'Presentations',
  'Research',
  'Testing Documents',
  'Final Documentation',
  'Other',
];

export const DocumentsTab: React.FC<DocumentsTabProps> = ({
  projectId,
  documents,
  onDocumentsUpdated,
  currentUserRole,
}) => {
  const { user } = useAuth();
  const { success, error } = useToast();
  const [modalOpen, setModalOpen] = useState(false);
  const [uploading, setUploading] = useState(false);

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Proposal');
  const [version, setVersion] = useState('1');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (file.size > 50 * 1024 * 1024) {
        error('File size exceeds the 50 MB maximum limit.');
        return;
      }
      setSelectedFile(file);
      if (!title) setTitle(file.name);
    }
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile) {
      error('Please choose a file to upload.');
      return;
    }

    setUploading(true);
    const formData = new FormData();
    formData.append('file', selectedFile);
    formData.append('title', title || selectedFile.name);
    formData.append('category', category);
    formData.append('version', version);

    try {
      const res = await api.post(`/documents/project/${projectId}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      onDocumentsUpdated([res.data.document, ...documents]);
      success('Document uploaded successfully!');
      setModalOpen(false);
      setTitle('');
      setSelectedFile(null);
    } catch (err: any) {
      error(err.response?.data?.message || 'Unable to upload document.');
    } finally {
      setUploading(false);
    }
  };

  const handleDownload = async (doc: Document) => {
    try {
      const res = await api.get(`/documents/${doc.id}/download`, {
        responseType: 'blob',
      });
      const blobUrl = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = blobUrl;
      link.setAttribute('download', doc.fileName || doc.title);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(blobUrl);
    } catch (err: any) {
      error(err.response?.data?.message || 'Failed to download document.');
    }
  };

  const handleDelete = async (doc: Document) => {
    if (!window.confirm(`Delete document "${doc.title}"?`)) return;
    try {
      await api.delete(`/documents/${doc.id}`);
      onDocumentsUpdated(documents.filter((d) => d.id !== doc.id));
      success('Document deleted');
    } catch (err: any) {
      error(err.response?.data?.message || 'Failed to delete document');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base font-semibold text-white">Project Documents & Artifacts</h2>
          <p className="text-xs text-slate-400">
            SRS documents, architecture diagrams, testing protocols, and faculty review presentations (Up to 50 MB)
          </p>
        </div>

        <Button
          onClick={() => setModalOpen(true)}
          size="sm"
          leftIcon={<Upload className="w-4 h-4" />}
        >
          Upload Document
        </Button>
      </div>

      {documents.length === 0 ? (
        <EmptyState
          icon={<FileText className="w-6 h-6" />}
          title="No documents uploaded"
          description="Upload your project proposal, SRS, presentations, or final documentation to keep deliverables organized."
          actionText="Upload Document"
          onAction={() => setModalOpen(true)}
        />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-border bg-surface-1">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-border bg-surface-2/40 text-slate-400 font-mono uppercase text-[10px]">
              <tr>
                <th className="px-5 py-3 font-semibold">Document</th>
                <th className="px-4 py-3 font-semibold">Category</th>
                <th className="px-4 py-3 font-semibold">Size</th>
                <th className="px-4 py-3 font-semibold">Version</th>
                <th className="px-4 py-3 font-semibold">Uploaded By</th>
                <th className="px-4 py-3 font-semibold">Date</th>
                <th className="px-5 py-3 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60 text-slate-200">
              {documents.map((doc) => {
                const canDelete =
                  doc.uploaderId === user?.id ||
                  currentUserRole === 'LEADER' ||
                  currentUserRole === 'ADMIN';

                return (
                  <tr key={doc.id} className="hover:bg-surface-2/30 transition-colors">
                    <td className="px-5 py-3.5 flex items-center gap-2.5">
                      <FileText className="w-4 h-4 text-indigo-400 shrink-0" />
                      <div>
                        <p className="font-semibold text-white hover:text-indigo-300 cursor-pointer" onClick={() => handleDownload(doc)}>
                          {doc.title}
                        </p>
                        <p className="text-[11px] font-mono text-slate-500 truncate max-w-xs">
                          {doc.fileName}
                        </p>
                      </div>
                    </td>

                    <td className="px-4 py-3.5">
                      <Badge variant="category">{doc.category}</Badge>
                    </td>

                    <td className="px-4 py-3.5 font-mono text-slate-400 text-[11px]">
                      {formatFileSize(doc.fileSize)}
                    </td>

                    <td className="px-4 py-3.5 font-mono text-slate-300">
                      v{doc.version}
                    </td>

                    <td className="px-4 py-3.5 text-slate-300">
                      {doc.uploader?.fullName || 'Teammate'}
                    </td>

                    <td className="px-4 py-3.5 font-mono text-slate-400 text-[11px]">
                      {new Date(doc.createdAt).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}
                    </td>

                    <td className="px-5 py-3.5 text-right space-x-2">
                      <button
                        onClick={() => handleDownload(doc)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-400 hover:bg-surface-2 transition-colors"
                        title="Download file"
                      >
                        <Download className="w-4 h-4" />
                      </button>

                      {canDelete && (
                        <button
                          onClick={() => handleDelete(doc)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-950/20 transition-colors"
                          title="Delete file"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Upload Document Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Upload Project Deliverable"
        subtitle="Store verified documents, reports, and presentations (Max 50 MB)"
      >
        <form onSubmit={handleUpload} className="space-y-4">
          <Input
            label="Document Title"
            placeholder="e.g. Software Requirements Specification v1.0"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Select
              label="Deliverable Category"
              options={CATEGORIES.map((c) => ({ label: c, value: c }))}
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            />

            <Input
              label="Version Number"
              type="number"
              min="1"
              value={version}
              onChange={(e) => setVersion(e.target.value)}
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-slate-300">
              Select Document File
            </label>
            <div className="border-2 border-dashed border-border hover:border-indigo-500/50 rounded-xl p-6 text-center transition-colors bg-surface-2/30">
              <input
                type="file"
                id="doc-file-input"
                onChange={handleFileChange}
                className="hidden"
                accept=".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.txt,.md,.zip"
              />
              <label
                htmlFor="doc-file-input"
                className="cursor-pointer flex flex-col items-center justify-center gap-2"
              >
                <Upload className="w-8 h-8 text-indigo-400" />
                <span className="text-xs font-medium text-slate-200">
                  {selectedFile ? selectedFile.name : 'Click to browse or drop file here'}
                </span>
                <span className="text-[11px] text-slate-500 font-mono">
                  Supported formats: PDF, Word, PPT, Excel, Text, Markdown, ZIP (up to 50 MB)
                </span>
              </label>
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-border">
            <Button type="button" variant="ghost" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" isLoading={uploading} disabled={!selectedFile}>
              Upload Document
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
