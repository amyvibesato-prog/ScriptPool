import React from 'react';
import {
  FileText,
  FolderSync,
  Image as ImageIcon,
  Database,
  Activity,
  Terminal,
  Code,
  Cpu,
  Box,
  Layers,
  Globe,
  Shield,
  Wrench,
  Sparkles,
  Zap,
  Flame,
  Binary,
  Monitor,
  Folder,
  Printer,
  Palette,
  Droplets,
  Pipette,
  ScanLine,
  Layers3,
  FileImage,
  Paintbrush,
  CircleDot,
  FileSearch,
  TextSearch,
  FileType,
  FileDigit,
  SearchCode,
  FileJson,
  Ruler,
  HardDrive,
  ChartNoAxesColumnIncreasing,
  Gauge,
  Files,
  FileDiff,
  FileStack,
  CopyCheck,
  Fingerprint,
  BadgeCheck,
  FileCheck2,
  FileWarning,
  FileLock2,
  FileKey,
  ShieldCheck,
  ScanSearch,
  FileClock,
  FolderSearch,
  FolderCheck,
  Folders,
  FileSymlink,
  ListFilter,
  FileArchive,
  FileInput,
  FileOutput,
  FileSpreadsheet,
  DatabaseZap,
  ListTree,
  SearchCheck,
  CircleHelp,
  ClipboardCheck,
} from 'lucide-react';

interface ProgramIconProps {
  icon: string;
  className?: string;
  size?: number;
}

const CmykIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <circle cx="9" cy="9" r="6" fill="#00AEEF" fillOpacity=".9" />
    <circle cx="15" cy="9" r="6" fill="#EC008C" fillOpacity=".82" />
    <circle cx="9" cy="15" r="6" fill="#FFF200" fillOpacity=".9" />
    <circle cx="15" cy="15" r="6" fill="#111111" fillOpacity=".9" />
  </svg>
);

const BlackInkIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M12 2.8C9.3 6.7 5 11 5 15.2a7 7 0 0 0 14 0c0-4.2-4.3-8.5-7-12.4Z" fill="#171717" stroke="currentColor" strokeWidth="1.5" />
    <path d="M9 16.5a3.2 3.2 0 0 0 3.2 3.2" stroke="#fff" strokeOpacity=".85" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

type SoftwareTileProps = { className?: string; size?: number };
const SoftwareTile: React.FC<SoftwareTileProps & { code: string; background: string; foreground: string }> = ({
  className,
  size,
  code,
  background,
  foreground,
}) => (
  <svg
    className={className}
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    aria-hidden="true"
  >
    <rect x="1" y="1" width="22" height="22" rx="5" fill={background} />
    <text
      x="12"
      y="16"
      textAnchor="middle"
      fontFamily="Arial, sans-serif"
      fontSize={code.length > 2 ? 8 : code.length > 1 ? 10 : 13}
      fontWeight="700"
      letterSpacing="-.4"
      fill={foreground}
    >
      {code}
    </text>
  </svg>
);

const AdobePsIcon: React.FC<SoftwareTileProps> = (props) => <SoftwareTile {...props} code="Ps" background="#001E36" foreground="#31A8FF" />;
const AdobeAiIcon: React.FC<SoftwareTileProps> = (props) => <SoftwareTile {...props} code="Ai" background="#330000" foreground="#FF9A00" />;
const AdobeIdIcon: React.FC<SoftwareTileProps> = (props) => <SoftwareTile {...props} code="Id" background="#49021F" foreground="#FF3366" />;
const AdobePrIcon: React.FC<SoftwareTileProps> = (props) => <SoftwareTile {...props} code="Pr" background="#00005B" foreground="#9999FF" />;
const AdobeAeIcon: React.FC<SoftwareTileProps> = (props) => <SoftwareTile {...props} code="Ae" background="#00005B" foreground="#9999FF" />;
const AdobeAuIcon: React.FC<SoftwareTileProps> = (props) => <SoftwareTile {...props} code="Au" background="#00005B" foreground="#9999FF" />;
const WordIcon: React.FC<SoftwareTileProps> = (props) => <SoftwareTile {...props} code="W" background="#185ABD" foreground="#FFFFFF" />;
const ExcelIcon: React.FC<SoftwareTileProps> = (props) => <SoftwareTile {...props} code="X" background="#107C41" foreground="#FFFFFF" />;
const PowerPointIcon: React.FC<SoftwareTileProps> = (props) => <SoftwareTile {...props} code="P" background="#C43E1C" foreground="#FFFFFF" />;
const OutlookIcon: React.FC<SoftwareTileProps> = (props) => <SoftwareTile {...props} code="O" background="#0078D4" foreground="#FFFFFF" />;
const OneNoteIcon: React.FC<SoftwareTileProps> = (props) => <SoftwareTile {...props} code="N" background="#7719AA" foreground="#FFFFFF" />;
const TeamsIcon: React.FC<SoftwareTileProps> = (props) => <SoftwareTile {...props} code="T" background="#6264A7" foreground="#FFFFFF" />;

export const PRESET_ICONS = [
  { key: 'FileText', label: 'Документ / Текст', icon: FileText },
  { key: 'FolderSync', label: 'Синхронізація / Файли', icon: FolderSync },
  { key: 'Image', label: 'Графіка / Фото', icon: ImageIcon },
  { key: 'Database', label: 'База даних / Дані', icon: Database },
  { key: 'Activity', label: 'Діагностика / Моніторинг', icon: Activity },
  { key: 'Terminal', label: 'Консоль / CLI', icon: Terminal },
  { key: 'Code', label: 'Скрипти / Python', icon: Code },
  { key: 'Cpu', label: 'Процесор / Обчислення', icon: Cpu },
  { key: 'Binary', label: 'Виконуваний файл / EXE', icon: Binary },
  { key: 'Globe', label: 'Мережа / Веб', icon: Globe },
  { key: 'Shield', label: 'Безпека / Захист', icon: Shield },
  { key: 'Wrench', label: 'Утиліта / Інструмент', icon: Wrench },
  { key: 'Zap', label: 'Швидкість / Автоматизація', icon: Zap },
  { key: 'Box', label: 'Пакет / Модуль', icon: Box },
  { key: 'CMYK', label: 'CMYK / Кольороподіл', icon: CmykIcon },
  { key: 'BLACK', label: 'BLACK / Чорна фарба', icon: BlackInkIcon },
  { key: 'PRINT', label: 'PRINT / Друкарня', icon: Printer },
  { key: 'PrintColors', label: 'Палітра друкарських кольорів', icon: Palette },
  { key: 'PrintInk', label: 'Фарба / Чорнила', icon: Droplets },
  { key: 'ColorPicker', label: 'Піпетка / Зразок кольору', icon: Pipette },
  { key: 'ColorScan', label: 'Сканування / Растр', icon: ScanLine },
  { key: 'ColorLayers', label: 'Шари / Кольороподіл', icon: Layers3 },
  { key: 'PrintImage', label: 'Макет / Зображення', icon: FileImage },
  { key: 'PrintBrush', label: 'Фарбування / Друк', icon: Paintbrush },
  { key: 'Halftone', label: 'Растрові точки', icon: CircleDot },
  { key: 'FileAnalysis', label: 'Аналіз файлу', icon: FileSearch },
  { key: 'NameScan', label: 'Аналіз назви файлу', icon: TextSearch },
  { key: 'SizeScan', label: 'Аналіз розміру файлу', icon: Ruler },
  { key: 'DiskUsage', label: 'Зайняте місце / диск', icon: HardDrive },
  { key: 'SizeChart', label: 'Статистика розмірів', icon: ChartNoAxesColumnIncreasing },
  { key: 'Performance', label: 'Швидкість аналізу', icon: Gauge },
  { key: 'TypeCheck', label: 'Перевірка типу файлу', icon: FileType },
  { key: 'NumberedFile', label: 'Нумерація файлів', icon: FileDigit },
  { key: 'ContentSearch', label: 'Пошук у вмісті', icon: SearchCode },
  { key: 'JsonFile', label: 'JSON / структуровані дані', icon: FileJson },
  { key: 'DuplicateScan', label: 'Пошук дублікатів', icon: CopyCheck },
  { key: 'CompareFiles', label: 'Порівняння файлів', icon: FileDiff },
  { key: 'FileCollection', label: 'Набір файлів', icon: Files },
  { key: 'FileStack', label: 'Стос файлів', icon: FileStack },
  { key: 'HashCheck', label: 'Хеш / цифровий відбиток', icon: Fingerprint },
  { key: 'IntegrityCheck', label: 'Цілісність файлу', icon: BadgeCheck },
  { key: 'FileVerified', label: 'Перевірений файл', icon: FileCheck2 },
  { key: 'FileWarning', label: 'Попередження про файл', icon: FileWarning },
  { key: 'FileLocked', label: 'Захищений файл', icon: FileLock2 },
  { key: 'FileKey', label: 'Ключ / доступ до файлу', icon: FileKey },
  { key: 'SafeScan', label: 'Перевірка безпеки', icon: ShieldCheck },
  { key: 'DeepScan', label: 'Глибоке сканування', icon: ScanSearch },
  { key: 'FileDate', label: 'Дата та час файлу', icon: FileClock },
  { key: 'FolderScan', label: 'Аналіз папок', icon: FolderSearch },
  { key: 'FolderVerified', label: 'Перевірка папки', icon: FolderCheck },
  { key: 'FolderGroup', label: 'Структура каталогів', icon: Folders },
  { key: 'FileLink', label: 'Посилання на файл', icon: FileSymlink },
  { key: 'FileFilters', label: 'Фільтр файлів', icon: ListFilter },
  { key: 'ArchiveFile', label: 'Архів / стиснення', icon: FileArchive },
  { key: 'FileImport', label: 'Імпорт файлу', icon: FileInput },
  { key: 'FileExport', label: 'Експорт файлу', icon: FileOutput },
  { key: 'Spreadsheet', label: 'Таблиці / електронні таблиці', icon: FileSpreadsheet },
  { key: 'DatabaseClean', label: 'Очищення даних', icon: DatabaseZap },
  { key: 'FileTree', label: 'Дерево файлів', icon: ListTree },
  { key: 'SearchResults', label: 'Перевірка результатів пошуку', icon: SearchCheck },
  { key: 'FileHelp', label: 'Довідка про файл', icon: CircleHelp },
  { key: 'AuditFiles', label: 'Контрольний список файлів', icon: ClipboardCheck },
  { key: 'AdobePhotoshop', label: 'Adobe Photoshop / обробка фото', icon: AdobePsIcon },
  { key: 'AdobeIllustrator', label: 'Adobe Illustrator / векторна графіка', icon: AdobeAiIcon },
  { key: 'AdobeInDesign', label: 'Adobe InDesign / верстка', icon: AdobeIdIcon },
  { key: 'AdobePremiere', label: 'Adobe Premiere Pro / відеомонтаж', icon: AdobePrIcon },
  { key: 'AdobeAfterEffects', label: 'Adobe After Effects / анімація', icon: AdobeAeIcon },
  { key: 'AdobeAudition', label: 'Adobe Audition / звук', icon: AdobeAuIcon },
  { key: 'MicrosoftWord', label: 'Microsoft Word / документи', icon: WordIcon },
  { key: 'MicrosoftExcel', label: 'Microsoft Excel / таблиці', icon: ExcelIcon },
  { key: 'MicrosoftPowerPoint', label: 'Microsoft PowerPoint / презентації', icon: PowerPointIcon },
  { key: 'MicrosoftOutlook', label: 'Microsoft Outlook / пошта', icon: OutlookIcon },
  { key: 'MicrosoftOneNote', label: 'Microsoft OneNote / нотатки', icon: OneNoteIcon },
  { key: 'MicrosoftTeams', label: 'Microsoft Teams / спілкування', icon: TeamsIcon },
];

export const ProgramIcon: React.FC<ProgramIconProps> = ({
  icon,
  className = 'w-6 h-6',
  size,
}) => {
  // Check if icon is a base64 or URL image
  if (icon && (icon.startsWith('data:image') || icon.startsWith('http://') || icon.startsWith('https://') || icon.startsWith('./') || icon.startsWith('/'))) {
    return (
      <img
        src={icon}
        alt="Program Icon"
        className={`${className} object-contain rounded-md`}
        style={size ? { width: size, height: size } : undefined}
      />
    );
  }

  // Lookup in preset map
  const match = PRESET_ICONS.find((p) => p.key === icon);
  if (match) {
    const IconComp = match.icon;
    return <IconComp className={className} size={size} />;
  }

  // Fallback icon
  return <Terminal className={className} size={size} />;
};
