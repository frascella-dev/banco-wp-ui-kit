/**
 * Banco — the admin UI kit of the frascella.dev WordPress plugins.
 * Package: @frascella-dev/banco-wp-ui-kit (github:frascella-dev/banco-wp-ui-kit#vX.Y.Z).
 * Types as documentation: the source is plain JavaScript.
 *
 * Slots: a child with slot="actions" goes in the head (Card, Header, Callout, Modal, Toolbar's
 * slot="side"), one with slot="footer" in Card's foot.
 */
import type { ReactNode } from 'react';

/** The names of Banco's icons (24px grid, stroke 1.75, currentColor). */
export type IconName =
	| 'plus' | 'minus' | 'check' | 'x' | 'chevron-down' | 'chevron-up' | 'chevron-left' | 'chevron-right' | 'chevrons-up-down'
	| 'arrow-up' | 'arrow-down' | 'arrow-left' | 'arrow-right' | 'trend-up' | 'trend-down' | 'search' | 'download' | 'upload'
	| 'trash' | 'edit' | 'copy' | 'more' | 'external' | 'mail' | 'calendar' | 'user' | 'users' | 'sliders' | 'eye' | 'link'
	| 'filter' | 'refresh' | 'info' | 'alert' | 'check-circle' | 'x-circle' | 'clock' | 'send' | 'star' | 'inbox' | 'bell'
	| 'globe' | 'image' | 'lock' | 'home' | 'chart' | 'file' | 'message' | 'help' | 'pin' | 'palette';

export declare const common: { __nextHasNoMarginBottom: true; __next40pxDefaultSize: true };
export declare const icons: IconName[];

export interface ConfigureOptions {
	/** Any of the kit's words: close, actions, moreActions, selectAll, selectRow, noResults, selected( n ), clearSelection, bulkRegion, search, searchPlaceholder, range( from, to, total ), page( p, n ), prevPage, nextPage, remove( what ), loading, unsaved, optional, copy, copied, checkGood, checkRecommended, checkCritical, preview, previewFrame, previewWidth, desktop, phone, language. */
	strings?: Record< string, string | ( ( ...args: any[] ) => any ) >;
	/** For numbers, e.g. 'it-IT'. Default: <html lang>. */
	locale?: string;
}
/** English and Italian are built in, picked from <html lang>. */
export declare function configure( options: ConfigureOptions ): void;
export declare function t( key: string, ...args: unknown[] ): any;
export declare function cx( ...names: unknown[] ): string;
export declare function nf( n: unknown ): unknown;

export interface MountOptions { props?: Record< string, unknown >; /** false when the views draw their own <div className="banco-app">. */ appClass?: boolean; debug?: boolean }
/** Mounts a view on #id and keeps WordPress's admin menu pinned as on core pages. */
export declare function mount( id: string, View: ( props: any ) => ReactNode, options?: MountOptions ): unknown;
export declare function useLeaveWarning( dirty: boolean ): void;

export interface IconProps { name: IconName; size?: number; label?: string; className?: string }

export interface AppProps { className?: string; children?: ReactNode }

export interface HeaderTab { key: string; label: string; href?: string; count?: number }
export interface HeaderProps {
	icon?: string;
	plugin: string;
	site?: string;
	title: ReactNode;
	tabs?: HeaderTab[];
	active?: string;
	tabsLabel?: string;
	onTab?: ( key: string ) => void;
	/** Or children with slot="actions". At most one primary. */
	actions?: ReactNode;
	children?: ReactNode;
}

export type Tone = 'success' | 'error' | 'warning' | 'info';
export interface PageNoticeProps { notice?: { status: Tone; text: ReactNode } | null; status?: Tone; text?: ReactNode; onRemove?: () => void; dismissible?: boolean }
export interface SubbarProps { back?: { href?: string; label: string; onClick?: () => void }; unsaved?: boolean | string; state?: ReactNode; children?: ReactNode }
export interface StepsProps { steps: string[]; current: number; label?: string }

export interface CardProps {
	title?: ReactNode;
	subtitle?: ReactNode;
	icon?: IconName;
	badge?: ReactNode;
	/** Or children with slot="actions". */
	actions?: ReactNode;
	/** Or children with slot="footer". */
	footer?: ReactNode;
	footNote?: ReactNode;
	divided?: boolean;
	flush?: boolean;
	attention?: boolean;
	href?: string;
	className?: string;
	children?: ReactNode;
}
export interface DashboardProps { children?: ReactNode }
export interface GridProps { columns?: number; children?: ReactNode }
export interface SectionsProps {
	sections: Array< [ string, string, IconName? ] | { key: string; label: string; icon?: IconName } >;
	label: string;
	/** A function of the open section's key, or elements with a `section` prop. */
	children: ( ( section: string ) => ReactNode ) | ReactNode;
	remember?: boolean;
	initial?: string;
	/** Controlled: the open section, and what to do when another is chosen. */
	value?: string;
	onChange?: ( key: string ) => void;
}
export interface SplitProps { children: [ ReactNode, ReactNode ] }

export interface TrendProps { value: string; dir: 'up' | 'down' | 'flat'; good?: boolean }
export interface StatProps {
	label: ReactNode;
	value: number | string;
	note?: ReactNode;
	icon?: IconName;
	trend?: TrendProps;
	/** The latest values: a 104×36 line beside the number. */
	spark?: number[];
	href?: string;
	accent?: boolean;
	className?: string;
}
export interface KpisProps { children?: ReactNode }

export type ColumnType = 'entity' | 'text' | 'muted' | 'date' | 'num' | 'badge' | 'status' | 'tags' | 'actions';
export interface TableColumn { key: string; label?: string; type?: ColumnType; sortable?: boolean; main?: boolean; render?: ( value: unknown, row: any ) => ReactNode }
/** A row action: a button (icon + label for screen readers), or a menu with `items`. */
export interface RowAction { label?: string; icon?: IconName; destructive?: boolean; variant?: string; href?: string; onClick?: ( row: any ) => void; items?: MenuItem[] }
export interface TableProps {
	/** Data mode. */
	columns?: TableColumn[];
	/** entity: { avatar, primary, secondary, href } · badge: { label, tone, dot } · status: { label, color } · tags: string[] · actions: RowAction[] */
	rows?: Array< { id?: string | number; selected?: boolean; [ key: string ]: unknown } >;
	selectable?: boolean;
	sort?: { key: string; dir: 'asc' | 'desc' };
	onSort?: ( key: string ) => void;
	onSelect?: ( id: unknown, checked: boolean ) => void;
	onSelectAll?: ( checked: boolean ) => void;
	density?: 'default' | 'compact';
	empty?: ReactNode;
	/** Markup mode: labels or { label, num, actions }, and the view's <tr>s as children. */
	head?: Array< string | { label?: string; num?: boolean; actions?: boolean } >;
	children?: ReactNode;
	busy?: boolean;
	caption?: string;
	scrollLabel?: string;
}
export interface CellTextProps { primary: ReactNode; secondary?: ReactNode; href?: string }
export interface BulkBarProps { count: number; onClear?: () => void; children?: ReactNode }
export interface ToolbarProps { side?: ReactNode; children?: ReactNode }
export interface FiltersProps { filters: Array< { key: string; label: ReactNode; count?: number } >; value?: string; onChange?: ( key: string ) => void; label: string }
export interface SearchProps { value?: string; onChange?: ( value: string ) => void; placeholder?: string; label?: string; width?: number }
export interface PagerProps { page: number; total: number; perPage?: number; onChange?: ( page: number ) => void }

export interface BadgeData { label: string; tone?: 'good' | 'warn' | 'bad' | 'info' | 'brand'; dot?: boolean }
export interface MiniListItem { href?: string; avatar?: string; title: ReactNode; badge?: BadgeData; text?: ReactNode; meta?: ReactNode }
export interface MiniListProps { items: MiniListItem[] }
export interface TimelineItem { who: ReactNode; when: ReactNode; subject?: ReactNode; body?: ReactNode; note?: boolean; event?: boolean }
export interface TimelineProps { items: TimelineItem[] }
export interface DetailsProps { items: Array< { label: ReactNode; value: ReactNode } >; columns?: number; rows?: boolean }

export interface ChartPoint { label: string; value: number; second?: number }
export interface ChartProps { type?: 'line' | 'bar'; data: ChartPoint[]; label: string; unit?: string; unit2?: string; height?: number; width?: number }
export interface LegendProps { items: Array< { label: ReactNode; second?: boolean } > }
export interface BarsProps { items: Array< { label: string; value: number } >; max?: number }
export interface ProgressProps { value: number; max?: number; label: string; title?: ReactNode }
export interface ChecksProps { items: Array< { status: 'good' | 'recommended' | 'critical'; title: ReactNode; text?: ReactNode; code?: string } >; compact?: boolean }

export interface BadgeProps { tone?: BadgeData[ 'tone' ]; dot?: boolean; label?: string; children?: ReactNode }
export interface StatusBadgeProps { color: string; dot?: boolean; label?: string; children?: ReactNode }
export interface DotProps { tone?: 'off' | 'warn' | 'bad' | 'brand' | 'live' }
export interface AvatarProps { name: string; src?: string; size?: 'small' | 'large'; decorative?: boolean }
export interface TagsProps { items: string[]; onRemove?: ( tag: string ) => void }
export interface CalloutProps { tone?: Tone | 'brand'; title?: ReactNode; icon?: IconName; children?: ReactNode }
export interface SnackbarProps { text?: ReactNode; action?: string; onAction?: () => void; icon?: IconName | false; dismissible?: boolean; onDismiss?: () => void; children?: ReactNode }
export interface EmptyProps { icon?: IconName; title: ReactNode; text?: ReactNode; action?: ReactNode; /** One quiet line, for a card or a short list. */ compact?: boolean; children?: ReactNode }
/** A table without rows (markup mode): words in one line where the first column starts, or an element. */
export interface EmptyRowProps { colSpan: number; children: ReactNode }
export interface LoadingProps { label?: string }
export interface SkeletonProps { variant?: 'text' | 'stat' | 'list' | 'table'; count?: number; label?: string }

export interface ButtonProps {
	variant?: 'primary' | 'secondary' | 'tertiary' | 'link';
	size?: 'default' | 'compact' | 'small';
	icon?: IconName;
	iconRight?: IconName;
	isDestructive?: boolean;
	isPressed?: boolean;
	isBusy?: boolean;
	href?: string;
	/** Names an icon-only button. */
	label?: string;
	disabled?: boolean;
	/** Design system only: draws a state. */
	demoState?: 'hover' | 'focus' | 'active';
	onClick?: ( event: any ) => void;
	children?: ReactNode;
	/** Anything else goes to WordPress's Button. */
	[ prop: string ]: unknown;
}
export interface MenuItem { label?: string; icon?: IconName; hint?: string; destructive?: boolean; disabled?: boolean; separator?: boolean; onClick?: () => void }
/** WordPress's DropdownMenu behind a «⋯». */
export interface MenuProps { items: MenuItem[]; label?: string; icon?: IconName; toggleProps?: Record< string, unknown >; popoverProps?: Record< string, unknown > }

export interface FieldsProps { grid?: boolean | 3; children?: ReactNode }
export interface ChecklistProps { legend: ReactNode; hint?: ReactNode; children?: ReactNode }
interface FieldBase { label?: string; help?: ReactNode; error?: ReactNode; optional?: boolean; demoState?: 'hover' | 'focus' | 'open'; onChange?: ( value: any ) => void; className?: string; [ prop: string ]: unknown }
export interface TextFieldProps extends FieldBase { value?: string; placeholder?: string; type?: string; mono?: boolean; disabled?: boolean; readOnly?: boolean; prefix?: ReactNode; suffix?: ReactNode }
export interface TextareaFieldProps extends FieldBase { value?: string; rows?: number; placeholder?: string; mono?: boolean }
/** Banco's select (WAI-ARIA select-only combobox): a button and a listbox; SelectControl's props work too. */
export interface SelectFieldProps extends FieldBase {
	options: Array< { value: string | number; label: string; disabled?: boolean; hint?: ReactNode } >;
	/** A string, or the strings chosen with `multiple`. */
	value?: string | number | Array< string >;
	onChange?: ( v: any ) => void;
	multiple?: boolean;
	/** Shown, grey, while nothing is chosen. */
	placeholder?: string;
	compact?: boolean;
	hideLabel?: boolean;
	hideLabelFromVision?: boolean;
	disabled?: boolean;
	required?: boolean;
	/** A hidden <select> with this name, for a form that is submitted. */
	name?: string;
	id?: string;
	className?: string;
}
/** A day, typed in the page's language or chosen on a calendar; values in YYYY-MM-DD. */
export interface DateFieldProps extends FieldBase {
	value?: string;
	onChange?: ( v: string ) => void;
	/** 'today' or YYYY-MM-DD. */
	min?: string;
	max?: string;
	/** Weekdays that cannot be chosen: 0 Sunday … 6 Saturday. */
	disabledDays?: number[];
	/** Days that cannot be chosen, YYYY-MM-DD. */
	disabledDates?: string[];
	isDayDisabled?: ( iso: string ) => boolean;
	disabled?: boolean;
	readOnly?: boolean;
	required?: boolean;
	placeholder?: string;
	compact?: boolean;
	hideLabel?: boolean;
	name?: string;
	id?: string;
	className?: string;
}
/** A time of day, typed or chosen from the times between min and max every step minutes; values in HH:MM. */
export interface TimeFieldProps extends FieldBase {
	value?: string;
	onChange?: ( v: string ) => void;
	/** HH:MM; default 00:00. */
	min?: string;
	/** HH:MM; default 23:59. */
	max?: string;
	/** Minutes between the times offered; default 30. */
	step?: number;
	disabledTimes?: string[];
	isTimeDisabled?: ( hhmm: string ) => boolean;
	disabled?: boolean;
	readOnly?: boolean;
	required?: boolean;
	placeholder?: string;
	compact?: boolean;
	hideLabel?: boolean;
	name?: string;
	id?: string;
	className?: string;
}
/** A DateField and a TimeField under one label; value YYYY-MM-DDTHH:MM, '' until both are there. */
export interface DateTimeFieldProps extends FieldBase { value?: string; onChange?: ( v: string ) => void; min?: string; max?: string; step?: number; disabled?: boolean; name?: string; className?: string }
/** A number with − and +; values as strings, as TextControl gives them. */
export interface NumberFieldProps extends FieldBase { value?: string | number; onChange?: ( v: string ) => void; min?: number | string; max?: number | string; step?: number | string; prefix?: ReactNode; suffix?: ReactNode; disabled?: boolean; readOnly?: boolean; placeholder?: string; compact?: boolean; hideLabel?: boolean; name?: string; id?: string; className?: string }
/** A colour: the system's picker and the code, #rrggbb. */
export interface ColorFieldProps extends FieldBase { value?: string; onChange?: ( v: string ) => void; disabled?: boolean; name?: string; className?: string }
/** One or more files, of the kinds in accept. */
export interface FileFieldProps extends FieldBase { accept?: string; multiple?: boolean; onChange?: ( files: FileList | null ) => void; disabled?: boolean; name?: string; className?: string }
export interface ToggleFieldProps { label: string; checked?: boolean; help?: ReactNode; disabled?: boolean; onChange?: ( checked: boolean ) => void; className?: string }
export interface CheckboxFieldProps { label: string; checked?: boolean; indeterminate?: boolean; help?: ReactNode; disabled?: boolean; onChange?: ( checked: boolean ) => void; className?: string }
export interface RadioFieldProps { label?: string; help?: ReactNode; options: Array< { value: string; label: string } >; value?: string; onChange?: ( value: string ) => void; className?: string }
export interface CopyFieldProps { label: string; value: string; help?: ReactNode }
export interface SegmentedProps { options: Array< { value: string; label: ReactNode; icon?: IconName } >; value?: string; onChange?: ( v: string ) => void; label: string }
/** WordPress's Modal. */
export interface ModalProps { title: string; lead?: ReactNode; icon?: IconName; destructive?: boolean; actions?: ReactNode; onClose?: () => void; /** WordPress's name for onClose: either works. */ onRequestClose?: () => void; size?: 'small' | 'medium' | 'large' | 'fill'; className?: string; children?: ReactNode }
export interface PreviewProps {
	/** The unsaved settings: a new preview 350ms after each change. */
	settings?: unknown;
	/** ( settings, lang ) => the html, or { html, ... }: shown in a sandboxed iframe. */
	load?: ( settings: unknown, lang: string ) => Promise< string | { html: string; [ key: string ]: unknown } >;
	languages?: Array< { value: string; label: string } >;
	title?: string;
	frameTitle?: string;
	busy?: boolean;
	error?: string;
	link?: ReactNode | ( ( result: any ) => ReactNode );
	device?: 'desktop' | 'mobile';
	children?: ReactNode;
	frameHeight?: number;
}

export declare function Icon( props: IconProps ): JSX.Element;
export declare function App( props: AppProps ): JSX.Element;
export declare function Header( props: HeaderProps ): JSX.Element;
export declare function PageNotice( props: PageNoticeProps ): JSX.Element | null;
export declare function Subbar( props: SubbarProps ): JSX.Element;
export declare function Steps( props: StepsProps ): JSX.Element;
export declare function Card( props: CardProps ): JSX.Element;
export declare function Dashboard( props: DashboardProps ): JSX.Element;
export declare function Grid( props: GridProps ): JSX.Element;
export declare function Sections( props: SectionsProps ): JSX.Element;
export declare function Split( props: SplitProps ): JSX.Element;
export declare function Stat( props: StatProps ): JSX.Element;
export declare function Trend( props: TrendProps ): JSX.Element;
export declare function Kpis( props: KpisProps ): JSX.Element;
export declare function Table( props: TableProps ): JSX.Element;
export declare function CellText( props: CellTextProps ): JSX.Element;
export declare function BulkBar( props: BulkBarProps ): JSX.Element;
export declare function Toolbar( props: ToolbarProps ): JSX.Element;
export declare function Filters( props: FiltersProps ): JSX.Element;
export declare function Search( props: SearchProps ): JSX.Element;
/** Nothing (null) when total is 0. */
export declare function Pager( props: PagerProps ): JSX.Element | null;
export declare function MiniList( props: MiniListProps ): JSX.Element;
export declare function Timeline( props: TimelineProps ): JSX.Element;
export declare function Details( props: DetailsProps ): JSX.Element;
export declare function Chart( props: ChartProps ): JSX.Element;
export declare function Legend( props: LegendProps ): JSX.Element;
export declare function Bars( props: BarsProps ): JSX.Element;
export declare function Progress( props: ProgressProps ): JSX.Element;
export declare function Checks( props: ChecksProps ): JSX.Element;
export declare function Badge( props: BadgeProps ): JSX.Element;
export declare function StatusBadge( props: StatusBadgeProps ): JSX.Element;
export declare function Dot( props: DotProps ): JSX.Element;
export declare function Avatar( props: AvatarProps ): JSX.Element;
export declare function Tags( props: TagsProps ): JSX.Element;
export declare function Callout( props: CalloutProps ): JSX.Element;
export declare function Snackbar( props: SnackbarProps ): JSX.Element;
export declare function Empty( props: EmptyProps ): JSX.Element;
export declare function EmptyRow( props: EmptyRowProps ): JSX.Element;
export declare function Loading( props: LoadingProps ): JSX.Element;
export declare function Skeleton( props: SkeletonProps ): JSX.Element;
export declare function Button( props: ButtonProps ): JSX.Element;
export declare function Spinner(): JSX.Element;
export declare function Menu( props: MenuProps ): JSX.Element;
export declare function Fields( props: FieldsProps ): JSX.Element;
export declare function Checklist( props: ChecklistProps ): JSX.Element;
export declare function TextField( props: TextFieldProps ): JSX.Element;
export declare function TextareaField( props: TextareaFieldProps ): JSX.Element;
export declare function SelectField( props: SelectFieldProps ): JSX.Element;
export declare function DateField( props: DateFieldProps ): JSX.Element;
export declare function TimeField( props: TimeFieldProps ): JSX.Element;
export declare function DateTimeField( props: DateTimeFieldProps ): JSX.Element;
export declare function NumberField( props: NumberFieldProps ): JSX.Element;
export declare function ColorField( props: ColorFieldProps ): JSX.Element;
export declare function FileField( props: FileFieldProps ): JSX.Element;
/** Gives the plain select, date, time and number inputs of .banco-php-field (or [data-banco-fields]) Banco's fields. */
export declare function enhance( root?: ParentNode ): void;
export declare function ToggleField( props: ToggleFieldProps ): JSX.Element;
export declare function CheckboxField( props: CheckboxFieldProps ): JSX.Element;
export declare function RadioField( props: RadioFieldProps ): JSX.Element;
export declare function CopyField( props: CopyFieldProps ): JSX.Element;
export declare function Segmented( props: SegmentedProps ): JSX.Element;
export declare function Modal( props: ModalProps ): JSX.Element;
export declare function Preview( props: PreviewProps ): JSX.Element;
