import React, { useState } from 'react';
import { DragDropContext, Droppable, Draggable, DropResult } from '@hello-pangea/dnd';
import { Plus, Clock, MessageSquare, Tag, User } from 'lucide-react';
import { Task, TaskStatus, ProjectRole, User as UserType } from '../../types';
import { Badge } from '../common/Badge';
import { Button } from '../common/Button';
import { TaskModal } from './TaskModal';
import { CreateTaskModal } from './CreateTaskModal';
import { useToast } from '../../contexts/ToastContext';
import api from '../../services/api';

interface KanbanTabProps {
  projectId: string;
  tasks: Task[];
  onTasksUpdated: (tasks: Task[]) => void;
  currentUserRole?: ProjectRole;
  members: Array<{ user: UserType; role: string }>;
  onProgressChanged?: () => void;
}

const COLUMNS: { id: TaskStatus; title: string; color: string; border: string }[] = [
  { id: 'TODO', title: 'TODO', color: 'text-slate-400', border: 'border-slate-700' },
  { id: 'IN_PROGRESS', title: 'IN PROGRESS', color: 'text-blue-400', border: 'border-blue-500/30' },
  { id: 'IN_REVIEW', title: 'IN REVIEW', color: 'text-purple-400', border: 'border-purple-500/30' },
  { id: 'COMPLETED', title: 'COMPLETED', color: 'text-emerald-400', border: 'border-emerald-500/30' },
];

export const KanbanTab: React.FC<KanbanTabProps> = ({
  projectId,
  tasks,
  onTasksUpdated,
  currentUserRole,
  members,
  onProgressChanged,
}) => {
  const { success, error } = useToast();
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [createModalOpen, setCreateModalOpen] = useState(false);

  // Group tasks by column
  const tasksByColumn: Record<TaskStatus, Task[]> = {
    TODO: tasks.filter((t) => t.status === 'TODO'),
    IN_PROGRESS: tasks.filter((t) => t.status === 'IN_PROGRESS'),
    IN_REVIEW: tasks.filter((t) => t.status === 'IN_REVIEW'),
    COMPLETED: tasks.filter((t) => t.status === 'COMPLETED'),
  };

  const onDragEnd = async (result: DropResult) => {
    const { source, destination, draggableId } = result;
    if (!destination) return;
    if (source.droppableId === destination.droppableId && source.index === destination.index) return;

    const newStatus = destination.droppableId as TaskStatus;
    const taskToMove = tasks.find((t) => t.id === draggableId);
    if (!taskToMove || taskToMove.status === newStatus) return;

    // Optimistically update local state
    const updatedTasks = tasks.map((t) =>
      t.id === draggableId ? { ...t, status: newStatus } : t
    );
    onTasksUpdated(updatedTasks);

    try {
      // Persist to real backend API
      const res = await api.patch(`/tasks/${draggableId}`, { status: newStatus });
      success(`Moved task to ${newStatus}`);
      if (onProgressChanged) onProgressChanged();
    } catch (err: any) {
      error('Failed to move task. Reverting position.');
      // Revert on failure
      onTasksUpdated(tasks);
    }
  };

  const handleTaskUpdated = (updated: Task) => {
    const newTasks = tasks.map((t) => (t.id === updated.id ? updated : t));
    onTasksUpdated(newTasks);
    setSelectedTask(updated);
    if (onProgressChanged) onProgressChanged();
  };

  const handleTaskDeleted = (deletedId: string) => {
    const newTasks = tasks.filter((t) => t.id !== deletedId);
    onTasksUpdated(newTasks);
    setSelectedTask(null);
    if (onProgressChanged) onProgressChanged();
  };

  const handleTaskCreated = (newTask: Task) => {
    onTasksUpdated([newTask, ...tasks]);
    if (onProgressChanged) onProgressChanged();
  };

  return (
    <div className="space-y-4">
      {/* Kanban Header / Actions */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base font-semibold text-white">Project Workboard</h2>
          <p className="text-xs text-slate-400">
            Drag cards between columns to transition status & recalculate progress
          </p>
        </div>

        <Button
          onClick={() => setCreateModalOpen(true)}
          size="sm"
          leftIcon={<Plus className="w-4 h-4" />}
        >
          Add Task
        </Button>
      </div>

      {/* Drag and Drop Kanban Board */}
      <DragDropContext onDragEnd={onDragEnd}>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 overflow-x-auto pb-4">
          {COLUMNS.map((col) => {
            const colTasks = tasksByColumn[col.id] || [];

            return (
              <div
                key={col.id}
                className="flex flex-col rounded-xl bg-surface-1/90 border border-border min-h-[520px] max-h-[750px]"
              >
                {/* Column Header */}
                <div className={`flex items-center justify-between px-4 py-3 border-b ${col.border} bg-surface-2/30`}>
                  <div className="flex items-center gap-2">
                    <span className={`text-xs font-mono font-bold tracking-wider uppercase ${col.color}`}>
                      {col.title}
                    </span>
                    <span className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-surface-3 text-slate-300 font-semibold">
                      {colTasks.length}
                    </span>
                  </div>
                </div>

                {/* Droppable Area */}
                <Droppable droppableId={col.id}>
                  {(provided, snapshot) => (
                    <div
                      ref={provided.innerRef}
                      {...provided.droppableProps}
                      className={`flex-1 p-2.5 overflow-y-auto space-y-2.5 transition-colors ${
                        snapshot.isDraggingOver ? 'bg-indigo-950/20' : ''
                      }`}
                    >
                      {colTasks.map((task, index) => (
                        <Draggable key={task.id} draggableId={task.id} index={index}>
                          {(dragProvided, dragSnapshot) => (
                            <div
                              ref={dragProvided.innerRef}
                              {...dragProvided.draggableProps}
                              {...dragProvided.dragHandleProps}
                              onClick={() => setSelectedTask(task)}
                              className={`p-3.5 rounded-lg bg-surface-2/80 hover:bg-surface-2 border transition-all cursor-pointer select-none space-y-2.5 ${
                                dragSnapshot.isDragging
                                  ? 'border-indigo-500 shadow-2xl scale-[1.02] bg-surface-3'
                                  : 'border-border hover:border-slate-600 shadow-sm'
                              }`}
                            >
                              {/* Top row: Code + Priority */}
                              <div className="flex items-center justify-between">
                                <span className="font-mono text-[10px] font-semibold text-slate-400">
                                  {task.taskCode || 'TASK'}
                                </span>
                                <Badge variant="priority" priority={task.priority}>
                                  {task.priority}
                                </Badge>
                              </div>

                              {/* Title */}
                              <p className="text-xs font-medium text-slate-100 leading-snug line-clamp-2">
                                {task.title}
                              </p>

                              {/* Labels */}
                              {task.labels && (
                                <div className="flex flex-wrap gap-1">
                                  {task.labels.split(',').slice(0, 2).map((lbl, i) => (
                                    <span
                                      key={i}
                                      className="px-1.5 py-0.2 rounded text-[10px] font-mono bg-surface-3 text-slate-400 border border-border/60"
                                    >
                                      {lbl.trim()}
                                    </span>
                                  ))}
                                </div>
                              )}

                              {/* Bottom row: Assignee, Comments, Due Date */}
                              <div className="pt-2 border-t border-border/50 flex items-center justify-between text-[11px] text-slate-400">
                                <div className="flex items-center gap-1.5">
                                  {task.assignee ? (
                                    task.assignee.avatarUrl ? (
                                      <img
                                        src={task.assignee.avatarUrl}
                                        alt={task.assignee.fullName}
                                        className="w-5 h-5 rounded-full object-cover border border-border"
                                        title={task.assignee.fullName}
                                      />
                                    ) : (
                                      <div
                                        className="w-5 h-5 rounded-full bg-indigo-600/30 text-indigo-300 flex items-center justify-center text-[10px] font-bold"
                                        title={task.assignee.fullName}
                                      >
                                        {task.assignee.fullName.charAt(0)}
                                      </div>
                                    )
                                  ) : (
                                    <div
                                      className="w-5 h-5 rounded-full bg-surface-3 text-slate-500 flex items-center justify-center text-[10px]"
                                      title="Unassigned"
                                    >
                                      <User className="w-3 h-3" />
                                    </div>
                                  )}
                                  <span className="truncate max-w-[80px] text-[10px]">
                                    {task.assignee?.fullName?.split(' ')[0] || 'Unassigned'}
                                  </span>
                                </div>

                                <div className="flex items-center gap-2 font-mono text-[10px]">
                                  {task.comments && task.comments.length > 0 && (
                                    <span className="flex items-center gap-1 text-slate-400">
                                      <MessageSquare className="w-3 h-3" />
                                      {task.comments.length}
                                    </span>
                                  )}

                                  {task.dueDate && (
                                    <span className="flex items-center gap-1 text-slate-400">
                                      <Clock className="w-3 h-3 text-slate-500" />
                                      {new Date(task.dueDate).toLocaleDateString([], { month: 'numeric', day: 'numeric' })}
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>
                          )}
                        </Draggable>
                      ))}
                      {provided.placeholder}
                    </div>
                  )}
                </Droppable>
              </div>
            );
          })}
        </div>
      </DragDropContext>

      {/* Task Details / Edit Modal */}
      <TaskModal
        task={selectedTask}
        isOpen={!!selectedTask}
        onClose={() => setSelectedTask(null)}
        onTaskUpdated={handleTaskUpdated}
        onTaskDeleted={handleTaskDeleted}
        currentUserRole={currentUserRole}
        projectMembers={members}
      />

      {/* Create Task Modal */}
      <CreateTaskModal
        projectId={projectId}
        isOpen={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
        onTaskCreated={handleTaskCreated}
        members={members}
      />
    </div>
  );
};
