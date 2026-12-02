import React, { useState } from 'react';
import {
  Plus,
  ChevronDown,
  ChevronRight,
  Folder,
  FolderOpen,
  MoreVertical,
  Edit2,
  Trash2,
  Layers,
} from 'lucide-react';
import { Group, Program, RunningProcess } from '../types';
import { ProgramIcon } from './ProgramIcon';

interface LeftPanelProps {
  groups: Group[];
  programs: Program[];
  selectedProgramId: string | null;
  onSelectProgram: (id: string) => void;
  onOpenAddProgram: () => void;
  onOpenAddGroup: () => void;
  onOpenRenameGroup: (group: Group) => void;
  onDeleteGroup: (groupId: string) => void;
  onToggleCollapseGroup: (groupId: string) => void;
  onMoveProgramToGroup: (programId: string, targetGroupId: string) => void;
  activeProcesses: RunningProcess[];
  isDarkMode: boolean;
}

export const LeftPanel: React.FC<LeftPanelProps> = ({
  groups,
  programs,
  selectedProgramId,
  onSelectProgram,
  onOpenAddProgram,
  onOpenAddGroup,
  onOpenRenameGroup,
  onDeleteGroup,
  onToggleCollapseGroup,
  onMoveProgramToGroup,
  activeProcesses,
  isDarkMode,
}) => {
  const [activeMenuGroupId, setActiveMenuGroupId] = useState<string | null>(null);
  const [draggingProgramId, setDraggingProgramId] = useState<string | null>(null);

  const isProgramRunning = (programId: string) => {
    return activeProcesses.some((p) => p.programId === programId && p.status === 'running');
  };

  return (
    <aside
      className={`w-80 border-r flex flex-col shrink-0 select-none overflow-hidden h-full transition-colors ${
        isDarkMode
          ? 'bg-[#18181b]/95 border-[#27272a]'
          : 'bg-[#f8fafc] border-zinc-200 shadow-xs'
      }`}
    >
      {/* Action Buttons Header */}
      <div
        className={`p-3 border-b space-y-2 transition-colors ${
          isDarkMode ? 'bg-[#1b1b1e] border-[#27272a]' : 'bg-white border-zinc-200'
        }`}
      >
        <button
          onClick={onOpenAddProgram}
          className="w-full h-9 rounded-lg bg-blue-600 hover:bg-blue-500 active:bg-blue-700 text-white text-xs font-semibold flex items-center justify-center gap-1.5 shadow-sm shadow-blue-600/30 transition-all cursor-pointer"
        >
          <Plus className="w-4 h-4 stroke-[2.5]" />
          <span>Додати програму</span>
        </button>

        <button
          onClick={onOpenAddGroup}
          className={`w-full h-8 rounded-lg text-xs font-medium flex items-center justify-center gap-1.5 border transition-all cursor-pointer ${
            isDarkMode
              ? 'bg-[#27272a] hover:bg-zinc-700 text-zinc-300 hover:text-white border-zinc-700/60'
              : 'bg-zinc-100 hover:bg-zinc-200 text-zinc-700 hover:text-zinc-900 border-zinc-300'
          }`}
        >
          <Folder className="w-3.5 h-3.5 text-zinc-400" />
          <span>Створити групу</span>
        </button>
      </div>

      {/* Groups & Programs Tree */}
      <div className="flex-1 overflow-y-auto p-2 space-y-1 custom-scrollbar">
        {groups.length === 0 ? (
          <div className="text-center py-10 px-4">
            <Layers className="w-8 h-8 text-zinc-400 mx-auto mb-2 opacity-60" />
            <p className={`text-xs font-medium ${isDarkMode ? 'text-zinc-400' : 'text-zinc-600'}`}>
              Бібліотека порожня
            </p>
            <p className="text-[11px] text-zinc-400 mt-1">
              Створіть групу або додайте першу програму.
            </p>
          </div>
        ) : (
          groups.map((group) => {
            const groupPrograms = programs.filter((p) => p.groupId === group.id);
            const isMenuOpen = activeMenuGroupId === group.id;

            return (
              <div
                key={group.id}
                className="rounded-lg transition-colors"
                onDragOver={(e) => {
                  e.preventDefault();
                  e.dataTransfer.dropEffect = 'move';
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  if (draggingProgramId) {
                    onMoveProgramToGroup(draggingProgramId, group.id);
                    setDraggingProgramId(null);
                  }
                }}
              >
                {/* Group Header */}
                <div
                  className={`group relative flex items-center justify-between px-2 py-1.5 rounded-md transition-colors ${
                    isDarkMode
                      ? 'hover:bg-[#27272a]/70 text-zinc-300'
                      : 'hover:bg-zinc-200/70 text-zinc-700'
                  }`}
                >
                  <button
                    onClick={() => onToggleCollapseGroup(group.id)}
                    className="flex-1 flex items-center gap-2 text-left cursor-pointer min-w-0"
                  >
                    <span className="text-zinc-400 transition-transform">
                      {group.isCollapsed ? (
                        <ChevronRight className="w-3.5 h-3.5" />
                      ) : (
                        <ChevronDown className="w-3.5 h-3.5" />
                      )}
                    </span>
                    <span className="text-amber-500 shrink-0">
                      {group.isCollapsed ? (
                        <Folder className="w-3.5 h-3.5 fill-amber-500/20" />
                      ) : (
                        <FolderOpen className="w-3.5 h-3.5 fill-amber-500/30" />
                      )}
                    </span>
                    <span
                      className={`text-xs font-semibold truncate ${
                        isDarkMode ? 'text-zinc-200' : 'text-zinc-800'
                      }`}
                    >
                      {group.name}
                    </span>
                  </button>

                  <div className="flex items-center gap-1 shrink-0 ml-1">
                    <span
                      className={`text-[10px] font-mono px-1.5 py-0.5 rounded border ${
                        isDarkMode
                          ? 'bg-zinc-800 text-zinc-400 border-zinc-700/50'
                          : 'bg-zinc-200 text-zinc-600 border-zinc-300'
                      }`}
                    >
                      {groupPrograms.length}
                    </span>

                    {/* Group context options */}
                    <div className="relative">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveMenuGroupId(isMenuOpen ? null : group.id);
                        }}
                        className={`p-1 rounded transition-colors ${
                          isDarkMode
                            ? 'text-zinc-500 hover:text-zinc-200 hover:bg-zinc-700/50'
                            : 'text-zinc-400 hover:text-zinc-700 hover:bg-zinc-200'
                        }`}
                        title="Опції групи"
                      >
                        <MoreVertical className="w-3.5 h-3.5" />
                      </button>

                      {isMenuOpen && (
                        <>
                          <div
                            className="fixed inset-0 z-30"
                            onClick={() => setActiveMenuGroupId(null)}
                          />
                          <div
                            className={`absolute right-0 mt-1 w-44 border rounded-lg shadow-xl py-1 z-40 text-xs ${
                              isDarkMode
                                ? 'bg-[#242427] border-zinc-700 text-zinc-200'
                                : 'bg-white border-zinc-200 text-zinc-800'
                            }`}
                          >
                            <button
                              onClick={() => {
                                onOpenRenameGroup(group);
                                setActiveMenuGroupId(null);
                              }}
                              className={`w-full text-left px-3 py-1.5 flex items-center gap-2 ${
                                isDarkMode ? 'hover:bg-zinc-700' : 'hover:bg-zinc-100'
                              }`}
                            >
                              <Edit2 className="w-3.5 h-3.5 text-zinc-400" />
                              <span>Перейменувати</span>
                            </button>
                            <button
                              onClick={() => {
                                onDeleteGroup(group.id);
                                setActiveMenuGroupId(null);
                              }}
                              className={`w-full text-left px-3 py-1.5 text-rose-500 flex items-center gap-2 ${
                                isDarkMode ? 'hover:bg-zinc-700' : 'hover:bg-zinc-100'
                              }`}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>Видалити групу</span>
                            </button>
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                {/* Programs inside this group */}
                {!group.isCollapsed && (
                  <div className="pl-4 pr-1 py-0.5 space-y-0.5">
                    {groupPrograms.length === 0 ? (
                      <div
                        className={`py-2 px-3 text-[11px] italic border-l-2 ml-2 ${
                          isDarkMode
                            ? 'text-zinc-500 border-zinc-800'
                            : 'text-zinc-400 border-zinc-300'
                        }`}
                      >
                        Немає програм у цій групі
                      </div>
                    ) : (
                      groupPrograms.map((program) => {
                        const isSelected = selectedProgramId === program.id;
                        const running = isProgramRunning(program.id);

                        return (
                          <div
                            key={program.id}
                            draggable
                            onDragStart={(e) => {
                              setDraggingProgramId(program.id);
                              e.dataTransfer.setData('text/plain', program.id);
                            }}
                            onDragEnd={() => setDraggingProgramId(null)}
                            onClick={() => onSelectProgram(program.id)}
                            className={`group/prog relative flex items-center gap-2 px-2.5 py-2 rounded-lg cursor-pointer transition-all border ${
                              isSelected
                                ? isDarkMode
                                  ? 'bg-blue-600/20 text-white border-blue-500/50 shadow-sm'
                                  : 'bg-blue-50 text-blue-900 border-blue-300 shadow-sm'
                                : isDarkMode
                                ? 'text-zinc-300 hover:text-zinc-100 hover:bg-[#27272a]/60 border-transparent'
                                : 'text-zinc-700 hover:text-zinc-900 hover:bg-zinc-200/60 border-transparent'
                            }`}
                          >
                            {/* Icon with status pulse */}
                            <div
                              className={`relative shrink-0 w-6 h-6 rounded flex items-center justify-center border overflow-hidden ${
                                isDarkMode
                                  ? 'bg-zinc-800/80 text-blue-400 border-zinc-700/50'
                                  : 'bg-white text-blue-600 border-zinc-200 shadow-2xs'
                              }`}
                            >
                              <ProgramIcon icon={program.icon} className="w-4 h-4" />
                              {running && (
                                <span className="absolute -top-0.5 -right-0.5 w-2 h-2 bg-emerald-500 rounded-full animate-ping" />
                              )}
                            </div>

                            {/* Program Info */}
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-1.5">
                                <span className="text-xs font-medium truncate">
                                  {program.name}
                                </span>
                              </div>
                              <div
                                className={`flex items-center gap-1.5 text-[10px] ${
                                  isDarkMode ? 'text-zinc-400' : 'text-zinc-500'
                                }`}
                              >
                                <span
                                  className={`font-mono px-1 rounded text-[9px] font-semibold uppercase ${
                                    program.fileType === 'py'
                                      ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20'
                                      : 'bg-sky-500/10 text-sky-500 border border-sky-500/20'
                                  }`}
                                >
                                  .{program.fileType}
                                </span>
                                <span className="truncate">{program.version}</span>
                                {running && (
                                  <span className="text-emerald-500 font-semibold flex items-center gap-0.5 ml-auto text-[9px]">
                                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                    live
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Footer Info / Stats */}
      <div
        className={`p-3 border-t flex items-center justify-between text-[11px] transition-colors ${
          isDarkMode
            ? 'bg-[#161619] border-[#27272a] text-zinc-400'
            : 'bg-white border-zinc-200 text-zinc-500'
        }`}
      >
        <span>Програм: {programs.length}</span>
        <span>Груп: {groups.length}</span>
      </div>
    </aside>
  );
};
