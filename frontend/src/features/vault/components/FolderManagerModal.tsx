import React, { useState } from 'react';
import { X, FolderPlus, Edit2, Trash2, Check, AlertCircle, Folder as FolderIcon } from 'lucide-react';
import { Button } from '../../../components/ui/Button';
import { Input } from '../../../components/ui/Input';
import { useVaultStore } from '../stores/useVaultStore';
import { useVaultData, useVaultMutations } from '../hooks/useVaultData';

export const FolderManagerModal: React.FC = () => {
  const { isFolderModalOpen, closeFolderModal } = useVaultStore();
  const { folders } = useVaultData();
  const { createFolder, updateFolder, deleteFolder } = useVaultMutations();

  const [newFolderName, setNewFolderName] = useState('');
  const [editingFolderId, setEditingFolderId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isFolderModalOpen) return null;

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFolderName.trim()) return;
    setError(null);

    try {
      setIsSubmitting(true);
      await createFolder({ name: newFolderName.trim() });
      setNewFolderName('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create folder');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleStartEdit = (folder: { id: string; name: string }) => {
    setEditingFolderId(folder.id);
    setEditingName(folder.name);
    setError(null);
  };

  const handleSaveEdit = async (folderId: string) => {
    if (!editingName.trim()) return;
    setError(null);

    try {
      setIsSubmitting(true);
      await updateFolder({ id: folderId, data: { name: editingName.trim() } });
      setEditingFolderId(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update folder');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (folderId: string, folderName: string) => {
    if (!window.confirm(`Are you sure you want to delete the folder "${folderName}"? Items inside this folder will not be deleted.`)) {
      return;
    }
    setError(null);

    try {
      setIsSubmitting(true);
      await deleteFolder(folderId);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete folder');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-lg rounded-xl border border-slate-200 shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FolderIcon className="w-5 h-5 text-blue-600" />
            <h2 className="text-lg font-bold text-slate-900">Manage Folders</h2>
          </div>
          <button
            onClick={closeFolderModal}
            className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body Content */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1">
          {error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2 text-sm text-red-700">
              <AlertCircle className="w-4 h-4 text-red-500 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Add New Folder Form */}
          <form onSubmit={handleCreate} className="flex gap-2">
            <Input
              placeholder="New folder name (e.g. Work, Personal, Finances)"
              value={newFolderName}
              onChange={(e) => setNewFolderName(e.target.value)}
              disabled={isSubmitting}
            />
            <Button type="submit" isLoading={isSubmitting} disabled={isSubmitting || !newFolderName.trim()}>
              <FolderPlus className="w-4 h-4 mr-1.5" />
              Add
            </Button>
          </form>

          {/* Existing Folders List */}
          <div className="space-y-2">
            <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Your Folders ({folders.length})
            </h3>

            {folders.length === 0 ? (
              <div className="py-8 text-center text-slate-400 text-sm">
                No folders created yet. Add one above to organize your vault.
              </div>
            ) : (
              <div className="divide-y divide-slate-100 border border-slate-200 rounded-lg overflow-hidden">
                {folders.map((folder) => (
                  <div
                    key={folder.id}
                    className="p-3 flex items-center justify-between hover:bg-slate-50 transition-colors"
                  >
                    {editingFolderId === folder.id ? (
                      <div className="flex items-center gap-2 flex-1 mr-2">
                        <Input
                          value={editingName}
                          onChange={(e) => setEditingName(e.target.value)}
                          autoFocus
                          disabled={isSubmitting}
                        />
                        <button
                          type="button"
                          onClick={() => handleSaveEdit(folder.id)}
                          className="p-2 text-emerald-600 hover:bg-emerald-50 rounded-lg"
                        >
                          <Check className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingFolderId(null)}
                          className="p-2 text-slate-400 hover:bg-slate-100 rounded-lg"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ) : (
                      <>
                        <div className="flex items-center gap-3">
                          <FolderIcon className="w-4 h-4 text-blue-500" />
                          <span className="font-medium text-sm text-slate-800">
                            {folder.name}
                          </span>
                          <span className="text-xs text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full">
                            {folder.itemCount} items
                          </span>
                        </div>

                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => handleStartEdit(folder)}
                            title="Rename folder"
                            className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(folder.id, folder.name)}
                            title="Delete folder"
                            className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3 border-t border-slate-200 bg-slate-50 flex justify-end">
          <Button variant="outline" size="sm" onClick={closeFolderModal}>
            Close
          </Button>
        </div>
      </div>
    </div>
  );
};
