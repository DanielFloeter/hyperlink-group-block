/**
 * Hover effects as block styles, in two groups. One style of each group can
 * be active, so the names carry their group as prefix. The CSS is in style.scss.
 *
 * Pure functions only, see style-buttons.js for the Styles panel.
 */
import { __, _x } from '@wordpress/i18n';

const STYLE_PREFIX = 'is-style-';
const DEFAULT_CLASS = 'is-style-default';

// In the order of the Styles panel.
export const HOVER_GROUPS = [
	{
		label: __( 'Card effect', 'hyperlink-group-block' ),
		styles: [
			{ name: 'hgb-hover-lift', label: _x( 'Lift', 'block style', 'hyperlink-group-block' ) },
			{ name: 'hgb-hover-push', label: _x( 'Push out', 'block style', 'hyperlink-group-block' ) },
			{ name: 'hgb-hover-skew', label: _x( 'Skewed wipe', 'block style', 'hyperlink-group-block' ) },
			{ name: 'hgb-hover-diagonal', label: _x( 'Diagonal wipe', 'block style', 'hyperlink-group-block' ) },
			{ name: 'hgb-hover-circle', label: _x( 'Circle fill', 'block style', 'hyperlink-group-block' ) },
			{ name: 'hgb-hover-textfill', label: _x( 'Text fill', 'block style', 'hyperlink-group-block' ) },
			{ name: 'hgb-hover-roll', label: _x( 'Roll up', 'block style', 'hyperlink-group-block' ) },
			{ name: 'hgb-hover-frame', label: _x( 'Frame shift', 'block style', 'hyperlink-group-block' ) },
		],
	},
	{
		label: __( 'Heading underline', 'hyperlink-group-block' ),
		styles: [
			{ name: 'hgb-line-squeeze', label: _x( 'Squeeze', 'block style', 'hyperlink-group-block' ) },
			{ name: 'hgb-line-cover', label: _x( 'Cover up', 'block style', 'hyperlink-group-block' ) },
			{ name: 'hgb-line-glitch', label: _x( 'Glitch', 'block style', 'hyperlink-group-block' ) },
			{ name: 'hgb-line-double', label: _x( 'Double line', 'block style', 'hyperlink-group-block' ) },
			{ name: 'hgb-line-wave', label: _x( 'Wave', 'block style', 'hyperlink-group-block' ) },
		],
	},
];

export const HOVER_STYLES = HOVER_GROUPS.flatMap( ( { styles } ) => styles );

const toClass = ( name ) => STYLE_PREFIX + name;
const toClasses = ( className ) => ( className ?? '' ).split( /\s+/ ).filter( Boolean );
const toClassName = ( classes ) => classes.join( ' ' ) || undefined;
const getGroupClasses = ( name ) =>
	(
		HOVER_GROUPS.find( ( { styles } ) =>
			styles.some( ( style ) => style.name === name )
		)?.styles ?? []
	).map( ( style ) => toClass( style.name ) );

/**
 * Names of the active hover styles.
 *
 * @param {string|undefined} className The className attribute.
 * @return {string[]} Style names.
 */
export function getActiveStyles( className ) {
	const classes = toClasses( className );
	return HOVER_STYLES.map( ( { name } ) => name ).filter( ( name ) =>
		classes.includes( toClass( name ) )
	);
}

/**
 * Removes the hover styles of both groups. Other classes stay.
 *
 * @param {string|undefined} className The className attribute.
 * @return {string|undefined} New className.
 */
export function clearStyles( className ) {
	const remove = [
		DEFAULT_CLASS,
		...HOVER_STYLES.map( ( { name } ) => toClass( name ) ),
	];
	return toClassName(
		toClasses( className ).filter( ( name ) => ! remove.includes( name ) )
	);
}

/**
 * Adds a style and replaces the other one of its group, or removes the style
 * if it is active.
 *
 * @param {string|undefined} className The className attribute.
 * @param {string}           name      Style name.
 * @return {string|undefined} New className.
 */
export function toggleStyle( className, name ) {
	const classes = toClasses( className );
	const remove = [ DEFAULT_CLASS, ...getGroupClasses( name ) ];
	const others = classes.filter( ( other ) => ! remove.includes( other ) );
	return toClassName(
		classes.includes( toClass( name ) )
			? others
			: [ ...others, toClass( name ) ]
	);
}

/**
 * Applies the groups to a className that was changed elsewhere: "Reset" in the
 * panel menu, the block switcher or "Additional CSS class(es)". The style that
 * was added wins, `is-style-default` removes all.
 *
 * @param {string|undefined} previous className before the change.
 * @param {string|undefined} className className after the change.
 * @return {string|undefined} Resolved className, the same value if it is fine.
 */
export function resolveStyles( previous, className ) {
	const before = toClasses( previous );
	const classes = toClasses( className );
	if ( classes.includes( DEFAULT_CLASS ) && ! before.includes( DEFAULT_CLASS ) ) {
		return clearStyles( className );
	}
	const added = getActiveStyles( className ).filter(
		( name ) => ! before.includes( toClass( name ) )
	);
	const remove = added.flatMap( ( name ) =>
		getGroupClasses( name ).filter(
			( other ) =>
				other !== toClass( name ) &&
				// Pasted together: there is no "last one", keep both.
				! added.some( ( style ) => toClass( style ) === other )
		)
	);
	return classes.some( ( name ) => remove.includes( name ) )
		? toClassName( classes.filter( ( name ) => ! remove.includes( name ) ) )
		: className;
}

/**
 * Grid cells of the buttons: "Default" in the first row, then the groups in
 * two columns.
 *
 * @return {{cells: Object, frames: string[]}} Cells by style name, and the
 *         `grid-row` of the frame around each group.
 */
export function getLayout() {
	const cells = { default: { row: 1, column: 1, span: 2 } };
	const frames = [];
	let row = 2;
	HOVER_GROUPS.forEach( ( { label, styles } ) => {
		styles.forEach( ( { name }, index ) => {
			const isAlone = index % 2 === 0 && index === styles.length - 1;
			cells[ name ] = {
				row: row + Math.floor( index / 2 ),
				column: ( index % 2 ) + 1,
				span: isAlone ? 2 : 1,
				label,
			};
		} );
		const end = row + Math.ceil( styles.length / 2 );
		frames.push( `${ row } / ${ end }` );
		row = end;
	} );
	return { cells, frames };
}

/**
 * The style an arrow key, Home or End leads to.
 *
 * @param {Object}  cells Cells of getLayout().
 * @param {string}  name  Current style name.
 * @param {string}  key   Key name.
 * @param {boolean} isRTL Whether the panel runs from right to left.
 * @return {string|undefined} Style name, undefined at the edges.
 */
export function getNeighbour( cells, name, key, isRTL ) {
	const names = Object.keys( cells );
	const index = names.indexOf( name );
	const { row, column } = cells[ name ];
	const inRow = ( target ) =>
		names
			.filter(
				( other ) =>
					cells[ other ].row === target && cells[ other ].column <= column
			)
			.pop();
	switch ( key ) {
		case 'Home':
			return names[ 0 ];
		case 'End':
			return names[ names.length - 1 ];
		case 'ArrowLeft':
			return names[ index + ( isRTL ? 1 : -1 ) ];
		case 'ArrowRight':
			return names[ index + ( isRTL ? -1 : 1 ) ];
		case 'ArrowUp':
			return inRow( row - 1 );
		case 'ArrowDown':
			return inRow( row + 1 );
	}
}
