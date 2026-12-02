import React, { useState, useEffect, useMemo } from 'react';
import { Header } from './components/Header';
import { LeftPanel } from './components/LeftPanel';
import { RightPanel } from './components/RightPanel';
import { ProgramModal } from './components/ProgramModal';
import { GroupModal } from './components/GroupModal';
import { DeleteConfirmModal } from './components/DeleteConfirmModal';
import { ScreenshotLightbox } from './components/ScreenshotLightbox';
import { PythonCodeModal } from './components/PythonCodeModal';
import { FileViewerModal } from './components/FileViewerModal';
import { ActiveProcessesDrawer } from './components/ActiveProcessesDrawer';
import { Group, Program, RunningProcess, LibraryData, ProgramSaveInput } from './types';
import {
  loadLibraryDataAsync,
  saveLibraryData,
  exportLibraryAsJson,
  getThemePreference,
  setThemePreference,
  fileToBase64,
  importLibraryFromJsonFile,
  importLibraryBackup,
} from './utils/storage';
import { processManager } from './utils/runner';
import { isElectron } from './utils/electron';
import { DEFAULT_GROUPS, DEFAULT_PROGRAMS } from './data/defaultData';

export default function App() {
  const [libraryData, setLibraryData] = useState<LibraryData | null>(null);
  const [selectedProgramId, setSelectedProgramId] = useState<string | null>(null);
  const [isLibraryLoading, setIsLibraryLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => getThemePreference() === 'dark');

  // Processes state
  const [processes, setProcesses] = useState<RunningProcess[]>(() =>
    processManager.getAllProcesses()
  );

  // Modals state
  const [isProgramModalOpen, setIsProgramModalOpen] = useState(false);
  const [editingProgram, setEditingProgram] = useState<Program | null>(null);

  const [isGroupModalOpen, setIsGroupModalOpen] = useState(false);
  const [editingGroup, setEditingGroup] = useState<Group | null>(null);

  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<
    { type: 'program'; item: Program } | { type: 'group'; item: Group } | null
  >(null);

  const [lightboxState, setLightboxState] = useState<{
    isOpen: boolean;
    images: string[];
    index: number;
  }>({
    isOpen: false,
    images: [],
    index: 0,
  });

  const [isPythonModalOpen, setIsPythonModalOpen] = useState(false);
  const [isProcessesDrawerOpen, setIsProcessesDrawerOpen] = useState(false);
  const [viewingFileProgram, setViewingFileProgram] = useState<Program | null>(null);

  useEffect(() => {
    let cancelled = false;
    void loadLibraryDataAsync().then((data) => {
      if (cancelled) {
        return;
      }
      setLibraryData(data);
      setSelectedProgramId(data.programs[0]?.id || null);
      setIsLibraryLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  // Sync theme
  useEffect(() => {
    setThemePreference(isDarkMode ? 'dark' : 'light');
  }, [isDarkMode]);

  // Subscribe to running processes
  useEffect(() => {
    const unsubscribe = processManager.subscribe(() => {
      setProcesses(processManager.getAllProcesses());
    });
    return unsubscribe;
  }, []);

  const updateData = (newData: LibraryData) => {
    setLibraryData(newData);
    saveLibraryData(newData);
  };

  // Keyboard shortcut for search
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        const searchInput = document.querySelector('input[type="text"]') as HTMLInputElement;
        searchInput?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Filtered programs and groups based on search
  const { filteredGroups, filteredPrograms } = useMemo(() => {
    if (!libraryData) {
      return { filteredGroups: [], filteredPrograms: [] };
    }
    const q = searchQuery.toLowerCase().trim();
    if (!q) {
      return {
        filteredGroups: libraryData.groups,
        filteredPrograms: libraryData.programs,
      };
    }

    const matchedProgs = libraryData.programs.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.version.toLowerCase().includes(q) ||
        p.fileName.toLowerCase().includes(q) ||
        p.instructions.toLowerCase().includes(q)
    );

    const matchedGroupIds = new Set(matchedProgs.map((p) => p.groupId));
    const matchedGroups = libraryData.groups.filter(
      (g) => g.name.toLowerCase().includes(q) || matchedGroupIds.has(g.id)
    );

    return {
      filteredGroups: matchedGroups,
      filteredPrograms: matchedProgs,
    };
  }, [libraryData, searchQuery]);

  // Current selected program
  const currentProgram = useMemo(() => {
    if (!libraryData || !selectedProgramId) return null;
    return libraryData.programs.find((p) => p.id === selectedProgramId) || null;
  }, [libraryData, selectedProgramId]);

  const currentGroup = useMemo(() => {
    if (!libraryData || !currentProgram) return undefined;
    return libraryData.groups.find((g) => g.id === currentProgram.groupId);
  }, [libraryData, currentProgram]);

  const latestProcessForCurrentProgram = useMemo(() => {
    if (!currentProgram) return undefined;
    return processes
      .filter((p) => p.programId === currentProgram.id)
      .sort((a, b) => new Date(b.startedAt).getTime() - new Date(a.startedAt).getTime())[0];
  }, [processes, currentProgram]);

  // Program Handlers
  const handleSelectProgram = (id: string) => {
    setSelectedProgramId(id);
  };

  const handleLaunchProgram = (prog: Program) => {
    // Launch non-blocking via processManager
    processManager.launch(prog);

    // Update program lastRunAt and runCount
    const updatedPrograms = libraryData.programs.map((p) => {
      if (p.id === prog.id) {
        return {
          ...p,
          lastRunAt: new Date().toISOString(),
          runCount: (p.runCount || 0) + 1,
        };
      }
      return p;
    });

    updateData({
      ...libraryData,
      programs: updatedPrograms,
    });
  };

  const resolveProgramFilePath = async (
    programId: string,
    progData: ProgramSaveInput
  ): Promise<string> => {
    const api = window.electronAPI;
    if (!isElectron() || !api) {
      return progData.filePath;
    }
    if (progData.sourceFilePath) {
      return api.copyProgramFile(progData.sourceFilePath, programId, progData.fileName);
    }
    if (progData.fileType === 'py' && progData.fileContent) {
      return api.writeProgramSource(programId, progData.fileName, progData.fileContent);
    }
    return progData.filePath;
  };

  const handleSaveProgram = async (progData: ProgramSaveInput) => {
    const { sourceFilePath: _src, ...programFields } = progData;

    if (editingProgram) {
      const filePath = await resolveProgramFilePath(editingProgram.id, progData);
      const updatedPrograms = libraryData.programs.map((p) =>
        p.id === editingProgram.id
          ? {
              ...p,
              ...programFields,
              filePath,
            }
          : p
      );
      updateData({
        ...libraryData,
        programs: updatedPrograms,
      });
    } else {
      const newId = `prog-${Date.now()}`;
      const filePath = await resolveProgramFilePath(newId, progData);
      const newProgram: Program = {
        id: newId,
        addedAt: new Date().toISOString(),
        runCount: 0,
        ...programFields,
        filePath,
      };
      updateData({
        ...libraryData,
        programs: [...libraryData.programs, newProgram],
      });
      setSelectedProgramId(newProgram.id);
    }

    setIsProgramModalOpen(false);
    setEditingProgram(null);
  };

  const handleDeleteProgram = (prog: Program) => {
    setDeleteTarget({ type: 'program', item: prog });
    setIsDeleteDialogOpen(true);
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;

    if (deleteTarget.type === 'program') {
      const targetId = deleteTarget.item.id;
      const updated = libraryData.programs.filter((p) => p.id !== targetId);
      updateData({
        ...libraryData,
        programs: updated,
      });
      if (selectedProgramId === targetId) {
        setSelectedProgramId(updated[0]?.id || null);
      }
    } else if (deleteTarget.type === 'group') {
      const targetId = deleteTarget.item.id;
      // Also remove or reassign programs in this group
      const remainingGroups = libraryData.groups.filter((g) => g.id !== targetId);
      const fallbackGroupId = remainingGroups[0]?.id || '';
      const updatedPrograms = libraryData.programs.map((p) =>
        p.groupId === targetId ? { ...p, groupId: fallbackGroupId } : p
      );

      updateData({
        ...libraryData,
        groups: remainingGroups,
        programs: updatedPrograms,
      });
    }

    setDeleteTarget(null);
  };

  // Group Handlers
  const handleSaveGroup = (groupName: string) => {
    if (editingGroup) {
      const updatedGroups = libraryData.groups.map((g) =>
        g.id === editingGroup.id ? { ...g, name: groupName } : g
      );
      updateData({
        ...libraryData,
        groups: updatedGroups,
      });
    } else {
      const newGroup: Group = {
        id: `grp-${Date.now()}`,
        name: groupName,
        isCollapsed: false,
        order: libraryData.groups.length + 1,
      };
      updateData({
        ...libraryData,
        groups: [...libraryData.groups, newGroup],
      });
    }
    setIsGroupModalOpen(false);
    setEditingGroup(null);
  };

  const handleDeleteGroup = (groupId: string) => {
    const grp = libraryData.groups.find((g) => g.id === groupId);
    if (!grp) return;
    setDeleteTarget({ type: 'group', item: grp });
    setIsDeleteDialogOpen(true);
  };

  const handleToggleCollapseGroup = (groupId: string) => {
    const updated = libraryData.groups.map((g) =>
      g.id === groupId ? { ...g, isCollapsed: !g.isCollapsed } : g
    );
    updateData({
      ...libraryData,
      groups: updated,
    });
  };

  const handleMoveProgramToGroup = (programId: string, targetGroupId: string) => {
    const updated = libraryData.programs.map((p) =>
      p.id === programId ? { ...p, groupId: targetGroupId } : p
    );
    updateData({
      ...libraryData,
      programs: updated,
    });
  };

  // Lightbox handlers
  const handleOpenLightbox = (image: string, index: number) => {
    if (!currentProgram) return;
    setLightboxState({
      isOpen: true,
      images: currentProgram.screenshots,
      index,
    });
  };

  // Quick add screenshot to current program
  const handleAddScreenshotToCurrentProgram = (prog: Program) => {
    const appendScreenshots = (newUrls: string[]) => {
      const updated = libraryData.programs.map((p) =>
        p.id === prog.id ? { ...p, screenshots: [...p.screenshots, ...newUrls] } : p
      );
      updateData({
        ...libraryData,
        programs: updated,
      });
    };

    if (isElectron() && window.electronAPI) {
      void window.electronAPI.selectScreenshots().then((paths) => {
        if (paths.length > 0) {
          appendScreenshots(paths);
        }
      });
      return;
    }

    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.multiple = true;
    input.onchange = async (e: Event) => {
      const files = (e.target as HTMLInputElement).files;
      if (!files || files.length === 0) return;

      const newUrls: string[] = [];
      for (let i = 0; i < files.length; i++) {
        const b64 = await fileToBase64(files[i]);
        newUrls.push(b64);
      }
      appendScreenshots(newUrls);
    };
    input.click();
  };

  // Import JSON backup
  const applyImportedLibrary = (parsed: LibraryData) => {
    updateData(parsed);
    if (parsed.programs.length > 0) {
      setSelectedProgramId(parsed.programs[0].id);
    }
  };

  const handleImportBackup = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const parsed = await importLibraryFromJsonFile(file);
      applyImportedLibrary(parsed);
    } catch (err) {
      alert('Помилка імпорту файлу JSON: ' + err);
    }
  };

  const handleImportBackupNative = async () => {
    try {
      const parsed = await importLibraryBackup();
      if (parsed) {
        applyImportedLibrary(parsed);
      }
    } catch (err) {
      alert('Помилка імпорту: ' + err);
    }
  };

  // Reset defaults
  const handleResetDefaults = () => {
    const initial: LibraryData = {
      version: '1.0.0',
      lastUpdated: new Date().toISOString(),
      groups: DEFAULT_GROUPS,
      programs: DEFAULT_PROGRAMS,
    };
    updateData(initial);
    setSelectedProgramId(initial.programs[0]?.id || null);
  };

  if (isLibraryLoading || !libraryData) {
    return (
      <div className="h-screen w-screen flex items-center justify-center bg-[#18181b] text-zinc-300 text-sm">
        Завантаження бібліотеки Scriptpool…
      </div>
    );
  }

  return (
    <div className={`h-screen w-screen flex flex-col overflow-hidden font-sans ${isDarkMode ? 'dark' : 'light'}`}>
      {/* Top Header */}
      <Header
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        isDarkMode={isDarkMode}
        onToggleTheme={() => setIsDarkMode(!isDarkMode)}
        activeProcesses={processManager.getActiveProcesses()}
        onOpenProcessesDrawer={() => setIsProcessesDrawerOpen(true)}
        onOpenPythonCodeModal={() => setIsPythonModalOpen(true)}
        onExportBackup={async () => {
          try {
            await exportLibraryAsJson(libraryData);
          } catch (err) {
            alert('Не вдалося створити архів бібліотеки: ' + (err instanceof Error ? err.message : String(err)));
          }
        }}
        onImportBackup={handleImportBackup}
        onImportBackupNative={isElectron() ? handleImportBackupNative : undefined}
        onResetDefaults={handleResetDefaults}
      />

      {/* Main Split Window */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Panel: Groups & Programs Tree */}
        <LeftPanel
          groups={filteredGroups}
          programs={filteredPrograms}
          selectedProgramId={selectedProgramId}
          onSelectProgram={handleSelectProgram}
          onOpenAddProgram={() => {
            setEditingProgram(null);
            setIsProgramModalOpen(true);
          }}
          onOpenAddGroup={() => {
            setEditingGroup(null);
            setIsGroupModalOpen(true);
          }}
          onOpenRenameGroup={(group) => {
            setEditingGroup(group);
            setIsGroupModalOpen(true);
          }}
          onDeleteGroup={handleDeleteGroup}
          onToggleCollapseGroup={handleToggleCollapseGroup}
          onMoveProgramToGroup={handleMoveProgramToGroup}
          activeProcesses={processes}
          isDarkMode={isDarkMode}
        />

        {/* Right Panel: Selected Program Details, Instructions, Gallery, Console */}
        <RightPanel
          program={currentProgram}
          group={currentGroup}
          onLaunch={handleLaunchProgram}
          onEdit={(prog) => {
            setEditingProgram(prog);
            setIsProgramModalOpen(true);
          }}
          onDelete={handleDeleteProgram}
          onViewFile={(prog) => setViewingFileProgram(prog)}
          onOpenLightbox={handleOpenLightbox}
          onAddScreenshot={handleAddScreenshotToCurrentProgram}
          currentProcess={latestProcessForCurrentProgram}
          onStopProcess={(pid) => processManager.stopProcess(pid)}
          onAddNewProgram={() => {
            setEditingProgram(null);
            setIsProgramModalOpen(true);
          }}
          isDarkMode={isDarkMode}
        />
      </div>

      {/* Modals & Dialogs */}
      <ProgramModal
        isOpen={isProgramModalOpen}
        onClose={() => {
          setIsProgramModalOpen(false);
          setEditingProgram(null);
        }}
        onSave={handleSaveProgram}
        groups={libraryData.groups}
        editingProgram={editingProgram}
        isDarkMode={isDarkMode}
      />

      <GroupModal
        isOpen={isGroupModalOpen}
        onClose={() => {
          setIsGroupModalOpen(false);
          setEditingGroup(null);
        }}
        onSave={handleSaveGroup}
        editingGroup={editingGroup}
        isDarkMode={isDarkMode}
      />

      <DeleteConfirmModal
        isOpen={isDeleteDialogOpen}
        onClose={() => {
          setIsDeleteDialogOpen(false);
          setDeleteTarget(null);
        }}
        onConfirm={confirmDelete}
        title={deleteTarget?.type === 'program' ? 'Видалити програму' : 'Видалити групу'}
        description={
          deleteTarget?.type === 'program'
            ? `Ви впевнені, що хочете видалити програму «${deleteTarget.item.name}» з бібліотеки?`
            : `Ви впевнені, що хочете видалити групу «${deleteTarget?.item.name}»? Всі програми з цієї групи будуть переміщені.`
        }
        isDarkMode={isDarkMode}
      />

      <ScreenshotLightbox
        isOpen={lightboxState.isOpen}
        images={lightboxState.images}
        initialIndex={lightboxState.index}
        onClose={() => setLightboxState((prev) => ({ ...prev, isOpen: false }))}
      />

      <PythonCodeModal
        isOpen={isPythonModalOpen}
        onClose={() => setIsPythonModalOpen(false)}
        isDarkMode={isDarkMode}
      />

      <FileViewerModal
        isOpen={!!viewingFileProgram}
        onClose={() => setViewingFileProgram(null)}
        program={viewingFileProgram}
        onSaveContent={(programId, newContent) => {
          const prog = libraryData.programs.find((p) => p.id === programId);
          const updated = libraryData.programs.map((p) =>
            p.id === programId ? { ...p, fileContent: newContent } : p
          );
          updateData({
            ...libraryData,
            programs: updated,
          });
          if (isElectron() && window.electronAPI && prog?.fileType === 'py') {
            void window.electronAPI
              .writeProgramSource(programId, prog.fileName, newContent)
              .then((filePath) => {
                const withPath = libraryData.programs.map((p) =>
                  p.id === programId ? { ...p, fileContent: newContent, filePath } : p
                );
                updateData({ ...libraryData, programs: withPath });
              });
          }
        }}
        isDarkMode={isDarkMode}
      />

      <ActiveProcessesDrawer
        isOpen={isProcessesDrawerOpen}
        onClose={() => setIsProcessesDrawerOpen(false)}
        processes={processes}
        onStopProcess={(pid) => processManager.stopProcess(pid)}
        onSelectProgram={(pid) => setSelectedProgramId(pid)}
        isDarkMode={isDarkMode}
      />
    </div>
  );
}
