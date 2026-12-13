/**
 * Banco UI Kit Demo: one admin page with every component, as a plugin would write it.
 * In a plugin the import is '@frascella-dev/banco-wp-ui-kit'; here it is the kit's own source.
 */
import { useState } from '@wordpress/element';

import {
	Badge,
	Bars,
	BulkBar,
	Button,
	Callout,
	Card,
	Chart,
	Checks,
	CheckboxField,
	ColorField,
	CopyField,
	DateField,
	DateTimeField,
	EmptyRow,
	FileField,
	NumberField,
	TimeField,
	Dashboard,
	Details,
	Empty,
	Fields,
	Filters,
	Header,
	Kpis,
	Legend,
	MiniList,
	Modal,
	PageNotice,
	Pager,
	Preview,
	Progress,
	RadioField,
	Search,
	Sections,
	Segmented,
	SelectField,
	Skeleton,
	Snackbar,
	Split,
	Stat,
	Steps,
	Table,
	TextareaField,
	TextField,
	Timeline,
	ToggleField,
	Toolbar,
	mount,
	useLeaveWarning,
} from '../../src';

import './index.scss';

const site = window.bancoDemo?.site || 'Studio Esempio';
const days = [ '23 nov', '24', '25', '26', '27', '28', '29', '30', '1 dic', '2', '3', '4', '5', '6' ];
const sub = [ 12, 15, 11, 18, 22, 19, 14, 17, 25, 28, 24, 30, 27, 33 ];
const uns = [ 2, 1, 3, 1, 2, 4, 1, 2, 1, 3, 2, 1, 2, 1 ];

const people = [
	[ 'Giulia Conti', 'giulia.conti@esempio.it', 'Preventivo per un sito', 'new', 'oggi, 10:24' ],
	[ 'Marco Esposito', 'marco@esempio.it', 'Disponibilità a gennaio', 'new', 'oggi, 09:02' ],
	[ 'Sara Romano', 'sara.romano@esempio.it', 'Grazie per la risposta', 'answered', 'ieri' ],
	[ 'Luca Greco', 'luca.greco@esempio.it', 'Fattura di novembre', 'waiting', '3 dic' ],
	[ 'Anna Ferri', 'anna@esempio.it', 'Collaborazione', 'archived', '28 nov' ],
	[ 'Paolo Riva', 'paolo.riva@esempio.it', 'Link non funzionante', 'answered', '27 nov' ],
];
const STATES = {
	new: { label: 'Nuova', tone: 'info', dot: true },
	answered: { label: 'Risposta', tone: 'good', dot: true },
	waiting: { label: 'In attesa', tone: 'warn', dot: true },
	archived: { label: 'Archiviata' },
};

function Overview() {
	return (
		<>
			<Kpis>
				<Stat label="Iscritti" value={ 1284 } icon="users" trend={ { value: '+4%', dir: 'up' } } note="in 3 liste" />
				<Stat label="Aperture" value="46%" icon="eye" trend={ { value: '+2%', dir: 'up' } } note="ultimi 30 giorni" />
				<Stat label="Clic" value={ 312 } icon="link" trend={ { value: '−6%', dir: 'down' } } note="ultimi 30 giorni" />
				<Stat label="Disiscritti" value={ 7 } icon="user" trend={ { value: '−3', dir: 'down', good: true } } note="ultimi 30 giorni" />
			</Kpis>
			<Dashboard>
				<Card
					className="banco-dashboard__wide"
					title="Iscritti al giorno"
					subtitle="Ultime due settimane"
					actions={ <Legend items={ [ { label: 'Iscritti' }, { label: 'Disiscritti', second: true } ] } /> }
				>
					<Chart data={ days.map( ( d, i ) => ( { label: d, value: sub[ i ], second: uns[ i ] } ) ) } label="Iscritti e disiscritti al giorno" height={ 236 } />
				</Card>
				<Card title="Ultimi iscritti" flush divided actions={ <Button variant="link" size="compact">Vedi tutti</Button> }>
					<MiniList
						items={ people.slice( 0, 4 ).map( ( p ) => ( {
							avatar: p[ 0 ],
							title: p[ 0 ],
							text: p[ 1 ],
							meta: p[ 4 ],
							badge: { label: 'Confermata', tone: 'good', dot: true },
						} ) ) }
					/>
				</Card>
				<Card title="Da dove arrivano">
					<Bars items={ [ { label: 'Google', value: 412 }, { label: 'Instagram', value: 236 }, { label: 'Diretto', value: 188 }, { label: 'Newsletter', value: 94 } ] } />
				</Card>
				<Card title="Quote del mese">
					<Progress value={ 3912 } max={ 5000 } label="Email inviate" title="Email inviate: 3.912 di 5.000" />
				</Card>
				<Card title="Stato della configurazione" flush divided>
					<Checks
						compact
						items={ [
							{ status: 'good', title: 'Dominio verificato' },
							{ status: 'recommended', title: 'Aggiungi DMARC', code: 'v=DMARC1; p=none' },
							{ status: 'critical', title: 'Il cron di WordPress è spento' },
						] }
					/>
				</Card>
			</Dashboard>
		</>
	);
}

function Requests() {
	const [ filter, setFilter ] = useState( 'all' );
	const [ query, setQuery ] = useState( '' );
	const [ selected, setSelected ] = useState( [] );
	const [ sort, setSort ] = useState( { key: 'date', dir: 'desc' } );
	const [ page, setPage ] = useState( 1 );
	const [ asking, setAsking ] = useState( null );
	const [ snack, setSnack ] = useState( '' );

	const rows = people
		.filter( ( p ) => filter === 'all' || p[ 3 ] === filter )
		.filter( ( p ) => ! query || ( p[ 0 ] + p[ 1 ] ).toLowerCase().includes( query.toLowerCase() ) )
		.map( ( p ) => ( {
			id: p[ 1 ],
			selected: selected.includes( p[ 1 ] ),
			who: { avatar: p[ 0 ], primary: p[ 0 ], secondary: p[ 1 ], href: '#' },
			subject: p[ 2 ],
			state: STATES[ p[ 3 ] ],
			date: p[ 4 ],
			actions: [
				{
					label: 'Azioni',
					items: [
						{ label: 'Rispondi', icon: 'send' },
						{ label: 'Archivia', icon: 'inbox', onClick: () => setSnack( `${ p[ 0 ] }: archiviata.` ) },
						{ separator: true },
						{ label: 'Elimina', icon: 'trash', destructive: true, onClick: () => setAsking( p[ 0 ] ) },
					],
				},
			],
		} ) );

	return (
		<>
			<Card flush>
				{ selected.length > 0 ? (
					<BulkBar count={ selected.length } onClear={ () => setSelected( [] ) }>
						<Button variant="secondary" size="small" icon="check">Segna come risposte</Button>
						<Button variant="secondary" size="small" icon="trash" isDestructive>Elimina</Button>
					</BulkBar>
				) : (
					<Toolbar side={ <Search value={ query } onChange={ setQuery } placeholder="Cerca per nome o email" width={ 260 } /> }>
						<Filters
							label="Stato delle richieste"
							value={ filter }
							onChange={ setFilter }
							filters={ [
								{ key: 'all', label: 'Tutte', count: people.length },
								{ key: 'new', label: 'Nuove', count: 2 },
								{ key: 'answered', label: 'Risposte', count: 2 },
								{ key: 'waiting', label: 'In attesa', count: 1 },
								{ key: 'archived', label: 'Archiviate', count: 1 },
							] }
						/>
					</Toolbar>
				) }
				<Table
					caption="Richieste"
					selectable
					sort={ sort }
					onSort={ ( key ) => setSort( { key, dir: sort.key === key && sort.dir === 'desc' ? 'asc' : 'desc' } ) }
					onSelect={ ( id, on ) => setSelected( on ? [ ...selected, id ] : selected.filter( ( s ) => s !== id ) ) }
					onSelectAll={ ( on ) => setSelected( on ? rows.map( ( r ) => r.id ) : [] ) }
					columns={ [
						{ key: 'who', label: 'Persona', type: 'entity', sortable: true, main: true },
						{ key: 'subject', label: 'Oggetto' },
						{ key: 'state', label: 'Stato', type: 'badge' },
						{ key: 'date', label: 'Arrivata', type: 'date', sortable: true },
						{ key: 'actions', type: 'actions' },
					] }
					rows={ rows }
				/>
				<Pager page={ page } total={ 128 } perPage={ 6 } onChange={ setPage } />
			</Card>
			<Card title="Conversazione con Giulia Conti">
				<Timeline
					items={ [
						{ who: 'Giulia Conti', when: 'oggi, 10:24', subject: 'Preventivo per un sito', body: 'Buongiorno, vorrei un preventivo per un sito con prenotazioni.' },
						{ who: 'Tu', when: 'oggi, 10:40', note: true, body: 'Richiamare dopo pranzo.' },
						{ who: 'Sistema', when: 'oggi, 10:41', event: true, body: 'Stato cambiato in In attesa' },
					] }
				/>
			</Card>
			{ asking && (
				<Modal
					title={ `Eliminare la richiesta di ${ asking }?` }
					lead="Si cancellano anche i messaggi e le note. Non si può annullare."
					icon="trash"
					destructive
					onClose={ () => setAsking( null ) }
					actions={
						<>
							<Button variant="tertiary" onClick={ () => setAsking( null ) }>Annulla</Button>
							<Button variant="primary" isDestructive onClick={ () => { setAsking( null ); setSnack( 'Richiesta eliminata.' ); } }>Elimina la richiesta</Button>
						</>
					}
				/>
			) }
			{ snack && (
				<div className="banco-demo-snack">
					<Snackbar text={ snack } action="Annulla" onAction={ () => setSnack( '' ) } onDismiss={ () => setSnack( '' ) } />
				</div>
			) }
		</>
	);
}

function Settings( { onDirty } ) {
	const [ s, setS ] = useState( { name: site, email: 'ciao@esempio.it', reply: '', days: '90', list: 'clienti', copy: true, double: false, when: 'week', subject: 'Benvenuta, benvenuto!', body: 'Grazie per esserti iscritto.' } );
	const set = ( key ) => ( value ) => {
		setS( { ...s, [ key ]: value } );
		onDirty( true );
	};
	const emailError = s.email.includes( '@' ) && s.email.split( '@' )[ 1 ].includes( '.' ) ? undefined : 'Scrivi l’indirizzo intero, come nome@esempio.it.';
	return (
		<Sections
			label="Sezioni delle impostazioni"
			sections={ [
				[ 'sender', 'Mittente', 'mail' ],
				[ 'welcome', 'Benvenuto', 'send' ],
				[ 'lists', 'Liste', 'users' ],
				[ 'advanced', 'Avanzate', 'sliders' ],
			] }
		>
			{ ( section ) => (
				<>
					{ section === 'sender' && (
						<Card title="Mittente e risposte" subtitle="Come appaiono le email a chi le riceve." icon="mail" divided footer={ <Button variant="primary" onClick={ () => onDirty( false ) }>Salva le modifiche</Button> } footNote="Ultima modifica ieri">
							<Fields grid>
								<TextField label="Nome del mittente" value={ s.name } onChange={ set( 'name' ) } help="Lo vedono i destinatari accanto all’indirizzo." />
								<TextField label="Indirizzo del mittente" value={ s.email } onChange={ set( 'email' ) } error={ emailError } />
								<TextField label="Rispondi a" optional value={ s.reply } onChange={ set( 'reply' ) } placeholder="Uguale al mittente" />
								<TextField label="Conserva le richieste per" suffix="giorni" type="number" value={ s.days } onChange={ set( 'days' ) } />
							</Fields>
						</Card>
					) }
					{ section === 'welcome' && (
						<Split>
							<Card title="Email di benvenuto" divided>
								<Fields>
									<TextField label="Oggetto" value={ s.subject } onChange={ set( 'subject' ) } />
									<TextareaField label="Messaggio" value={ s.body } onChange={ set( 'body' ) } />
									<ToggleField label="Invia una copia a me" checked={ s.copy } onChange={ set( 'copy' ) } help="Ricevi ogni iscrizione anche per email." />
								</Fields>
							</Card>
							<Preview frameHeight={ 360 }>
								<div style={ { padding: 32, fontFamily: 'Georgia, serif' } }>
									<h2 style={ { fontWeight: 400 } }>{ s.subject }</h2>
									<p>{ s.body }</p>
								</div>
							</Preview>
						</Split>
					) }
					{ section === 'lists' && (
						<Card title="Liste" divided>
							<Fields>
								<SelectField label="Lista di destinazione" value={ s.list } onChange={ set( 'list' ) } options={ [ { value: 'clienti', label: 'Clienti' }, { value: 'eventi', label: 'Eventi' } ] } />
								<ToggleField label="Doppia conferma" checked={ s.double } onChange={ set( 'double' ) } help="Chi si iscrive conferma con un link." />
								<RadioField label="Quando inviare il riepilogo" value={ s.when } onChange={ set( 'when' ) } options={ [ { value: 'day', label: 'Ogni giorno' }, { value: 'week', label: 'Ogni lunedì' }, { value: 'never', label: 'Mai' } ] } />
							</Fields>
						</Card>
					) }
					{ section === 'advanced' && (
						<>
							<Callout tone="warning" title="Lista senza doppia conferma">
								Senza conferma, gli indirizzi sbagliati finiscono nella lista.
							</Callout>
							<Card title="Collegamento" divided>
								<Fields>
									<CopyField label="Shortcode" value='[postino form="iscrizione"]' help="Incollalo in una pagina." />
									<Details rows items={ [ { label: 'Versione', value: '0.1.0' }, { label: 'Ultimo invio', value: 'oggi, 09:00' } ] } />
								</Fields>
							</Card>
						</>
					) }
				</>
			) }
		</Sections>
	);
}

function States() {
	const [ period, setPeriod ] = useState( '30' );
	return (
		<>
			<Card title="Primo invio" subtitle="Passi, segmenti, scheletri, vuoto.">
				<Fields>
					<Steps steps={ [ 'Lista', 'Messaggio', 'Prova', 'Invio' ] } current={ 2 } label="Primo invio" />
					<Segmented label="Periodo" value={ period } onChange={ setPeriod } options={ [ { value: '7', label: '7 giorni' }, { value: '30', label: '30 giorni' }, { value: '90', label: '90 giorni' } ] } />
					<div style={ { display: 'flex', gap: 8, flexWrap: 'wrap' } }>
						<Badge label="Bozza" dot />
						<Badge tone="good" label="Inviato" dot />
						<Badge tone="warn" label="In coda" dot />
						<Badge tone="bad" label="Non riuscito" dot />
						<Badge tone="brand" label="In evidenza" />
					</div>
				</Fields>
			</Card>
			<Card>
				<Skeleton variant="list" count={ 3 } />
			</Card>
			<Card>
				<Empty icon="inbox" title="Nessuna richiesta, per ora" text="Quando qualcuno compila un modulo la trovi qui e nella tua email.">
					<Button variant="secondary" icon="plus">Crea un modulo</Button>
				</Empty>
			</Card>
			{ /* Long content, to try the admin menu while the page scrolls. */ }
			{ [ 1, 2, 3, 4, 5, 6 ].map( ( n ) => (
				<Card key={ n } title={ `Card ${ n }` }>
					<p>Una card per allungare la pagina: il menu di WordPress a sinistra deve restare fermo come nelle pagine di WordPress.</p>
				</Card>
			) ) }
		</>
	);
}

const months = [ 'Gennaio', 'Febbraio', 'Marzo', 'Aprile', 'Maggio', 'Giugno', 'Luglio', 'Agosto', 'Settembre', 'Ottobre', 'Novembre', 'Dicembre' ];

function FieldsView() {
	const [ f, setF ] = useState( { list: 'clienti', month: '', tags: [ 'news' ], day: '', from: '2026-12-15', time: '10:30', at: '', days: '30', price: '45.50', colour: '#4f3bd6', zone: 'Europe/Rome' } );
	const set = ( k ) => ( v ) => setF( ( o ) => ( { ...o, [ k ]: v } ) );
	const [ open, setOpen ] = useState( false );
	const zones = [ 'Europe/Amsterdam', 'Europe/Berlin', 'Europe/Lisbon', 'Europe/London', 'Europe/Madrid', 'Europe/Paris', 'Europe/Rome', 'Europe/Vienna', 'Europe/Zurich', 'America/New_York', 'America/Los_Angeles', 'Asia/Tokyo' ];
	return (
		<>
			<Card title="Scelte" subtitle="La lista si apre sotto il campo; tasti come in una select.">
				<Fields grid>
					<SelectField label="Lista di destinazione" value={ f.list } onChange={ set( 'list' ) } help="Gli iscritti di questa lista ricevono l’invio." options={ [ { value: 'clienti', label: 'Clienti' }, { value: 'eventi', label: 'Eventi' }, { value: 'prova', label: 'Prova (vuota)', disabled: true } ] } />
					<SelectField label="Mese" placeholder="Scegli il mese" value={ f.month } onChange={ set( 'month' ) } options={ months.map( ( m, i ) => ( { value: String( i + 1 ), label: m } ) ) } />
					<SelectField label="Etichette" multiple value={ f.tags } onChange={ set( 'tags' ) } options={ [ { value: 'news', label: 'Novità' }, { value: 'promo', label: 'Promozioni' }, { value: 'eventi', label: 'Eventi', hint: 'Solo chi è vicino' } ] } />
					<SelectField label="Fuso orario" optional value={ f.zone } onChange={ set( 'zone' ) } options={ zones.map( ( z ) => ( { value: z, label: z } ) ) } />
					<SelectField label="Con un errore" value="" options={ [ { value: '', label: '—' }, { value: 'a', label: 'Una scelta' } ] } error="Scegli la lista: senza non si può inviare." />
					<SelectField label="Disattivato" disabled value="a" options={ [ { value: 'a', label: 'Non si cambia' } ] } />
				</Fields>
			</Card>
			<Card title="Date e orari" subtitle="Scritti o scelti; giorni e orari che non si possono scegliere restano visibili, barrati.">
				<Fields grid>
					<DateField label="Giorno dell’appuntamento" value={ f.day } onChange={ set( 'day' ) } min="today" disabledDays={ [ 0 ] } help="Da oggi in poi; la domenica è chiuso." />
					<TimeField label="Orario" value={ f.time } onChange={ set( 'time' ) } min="09:00" max="19:00" step={ 30 } disabledTimes={ [ '13:00', '13:30' ] } help="Dalle 9 alle 19, ogni mezz’ora." />
					<DateField label="Dal" value={ f.from } onChange={ set( 'from' ) } />
					<DateTimeField label="Invia il" value={ f.at } onChange={ set( 'at' ) } min="2026-12-14T10:00" help="Nel fuso orario del sito." />
				</Fields>
			</Card>
			<Card title="Numeri, colori, file">
				<Fields grid>
					<NumberField label="Conserva le richieste per" suffix="giorni" min={ 1 } max={ 365 } value={ f.days } onChange={ set( 'days' ) } />
					<NumberField label="Prezzo" prefix="€" step="0.5" min={ 0 } value={ f.price } onChange={ set( 'price' ) } />
					<ColorField label="Colore del servizio" value={ f.colour } onChange={ set( 'colour' ) } />
					<FileField label="Importa un modulo" accept="application/json,.json" help="Il file .json esportato da un altro sito." />
					<TextField label="Sola lettura" value="Non si cambia, si copia" readOnly />
					<NumberField label="Disattivato" value="3" disabled />
					<CheckboxField label="Invia una copia a me" checked help="Ricevi ogni iscrizione anche per email." onChange={ () => {} } />
					<RadioField label="Quando" value="day" onChange={ () => {} } options={ [ { value: 'day', label: 'Ogni giorno' }, { value: 'week', label: 'Ogni lunedì' } ] } />
				</Fields>
				<p><Button variant="secondary" onClick={ () => setOpen( true ) }>Apri una finestra con dei campi</Button></p>
			</Card>
			<Card title="Una tabella vuota" flush divided>
				<Table columns={ [ { key: 'page', label: 'Pagina', main: true }, { key: 'views', label: 'Visite', type: 'num' }, { key: 'time', label: 'Tempo', type: 'num' } ] } rows={ [] } empty="Niente in questo periodo. I clic su numeri di telefono, indirizzi email e file si contano da soli; per gli altri aggiungi data-visite-event a un elemento." />
				<Pager page={ 1 } total={ 0 } perPage={ 25 } />
			</Card>
			<Card title="Una tabella a mano, vuota" flush divided>
				<Table head={ [ 'Servizio', { label: 'Durata', num: true }, { label: 'Prezzo', num: true } ] }>
					<EmptyRow colSpan={ 3 }>Nessun servizio. Aggiungine uno per aprire le prenotazioni.</EmptyRow>
				</Table>
			</Card>
			<Card title="Ultime visite">
				<Empty compact title="Niente in questo periodo." />
			</Card>
			{ open && (
				<Modal title="Sposta l’appuntamento" onClose={ () => setOpen( false ) } actions={ <><Button variant="tertiary" onClick={ () => setOpen( false ) }>Annulla</Button><Button variant="primary" onClick={ () => setOpen( false ) }>Sposta</Button></> }>
					<Fields>
						<DateField label="Giorno" value={ f.day } onChange={ set( 'day' ) } min="today" />
						<TimeField label="Orario" value={ f.time } onChange={ set( 'time' ) } />
						<SelectField label="Con" value={ f.list } onChange={ set( 'list' ) } options={ [ { value: 'clienti', label: 'Chi è libero' }, { value: 'eventi', label: 'Giulia' } ] } />
					</Fields>
				</Modal>
			) }
		</>
	);
}

function App() {
	const [ view, setView ] = useState( window.location.hash.slice( 1 ) || 'overview' );
	const [ dirty, setDirty ] = useState( false );
	const [ notice, setNotice ] = useState( { status: 'success', text: '«Novità di dicembre» è partita: 1.284 destinatari.' } );
	useLeaveWarning( dirty );
	const titles = { overview: 'Panoramica', requests: 'Richieste', settings: 'Impostazioni', states: 'Stati', fields: 'Campi' };
	return (
		<>
			<Header
				plugin="Banco"
				site={ site }
				title={ titles[ view ] }
				active={ view }
				onTab={ setView }
				tabs={ [
					{ key: 'overview', label: 'Panoramica' },
					{ key: 'requests', label: 'Richieste', count: 12 },
					{ key: 'settings', label: 'Impostazioni' },
					{ key: 'states', label: 'Stati' },
					{ key: 'fields', label: 'Campi' },
				] }
				actions={
					<>
						<Button variant="secondary" icon="send">Invia una prova</Button>
						<Button variant="primary" icon="plus">Nuovo invio</Button>
					</>
				}
			/>
			<PageNotice notice={ notice } onRemove={ () => setNotice( null ) } />
			{ view === 'overview' && <Overview /> }
			{ view === 'requests' && <Requests /> }
			{ view === 'settings' && <Settings onDirty={ setDirty } /> }
			{ view === 'states' && <States /> }
			{ view === 'fields' && <FieldsView /> }
		</>
	);
}

mount( 'banco-demo-app', App, { debug: true } );
