/**
 * Two groups of hover styles in the core Styles panel.
 *
 * Core selects one style per block and has no API to change that. So the events
 * on its buttons are caught (capture phase, before React handles them on the
 * root), and the state of the buttons is set on the DOM. No element is inserted
 * or moved: the button container becomes a grid, and its `::before`/`::after`
 * draw the frames (see editor.scss).
 *
 * If the markup of core changes and a button isn't recognized, core handles it.
 * Same approach as in the Gallery Styles plugin.
 */
import { _x } from '@wordpress/i18n';
import { useDispatch, useSelect } from '@wordpress/data';
import { useEffect, useRef } from '@wordpress/element';
import { store as blockEditorStore } from '@wordpress/block-editor';
import { store as blocksStore } from '@wordpress/blocks';

import {
	clearStyles,
	getActiveStyles,
	getLayout,
	getNeighbour,
	resolveStyles,
	toggleStyle,
} from './hover-styles';
import './editor.scss';

const PANEL =
	'.block-editor-block-inspector .block-editor-block-styles__variants';
const ITEM = '.block-editor-block-styles__item';
const NAVIGATION_KEYS = [
	'ArrowLeft',
	'ArrowRight',
	'ArrowUp',
	'ArrowDown',
	'Home',
	'End',
];

const { cells, frames } = getLayout();

/**
 * Name of the style a button stands for: by its `id` (WordPress 7.2+), its
 * `aria-label` (up to 7.1), or its text.
 *
 * @param {Element}  button      Button in the Styles panel.
 * @param {Object[]} blockStyles Styles in the panel, with "Default".
 * @return {string|undefined} Style name, undefined if unknown or ambiguous.
 */
export function getButtonStyle( button, blockStyles ) {
	const id = button.id.replace( /^block-editor-block-styles-\d+-/, '' );
	if ( blockStyles.some( ( { name } ) => name === id ) ) {
		return id;
	}
	const label = button.getAttribute( 'aria-label' ) ?? button.textContent.trim();
	const matches = blockStyles.filter(
		( style ) => ( style.label || style.name ) === label
	);
	return matches.length === 1 ? matches[ 0 ].name : undefined;
}

// Only write changes, otherwise the observer would loop.
function setAttribute( element, name, value ) {
	if ( element.getAttribute( name ) !== value ) {
		element.setAttribute( name, value );
	}
}

// The radios of WordPress 7.2+. They become checkboxes here, because several
// can be checked and a click on a checked one removes it.
const isComposite = ( item ) =>
	[ 'radio', 'checkbox' ].includes( item?.getAttribute( 'role' ) );

/**
 * Gives a button the solid or outline look of WordPress 7.2+. The class names
 * are hashed, so they are taken from the buttons: core always renders one solid
 * and the others outline.
 *
 * @param {Element[]} items    All buttons.
 * @param {Element}   button   Button to change.
 * @param {boolean}   isActive Whether its style is active.
 */
function setVariant( items, button, isActive ) {
	const find = ( suffix ) =>
		items
			.flatMap( ( item ) => [ ...item.classList ] )
			.find( ( name ) => name.endsWith( suffix ) );
	const solid = find( '__is-solid' );
	const outline = find( '__is-outline' );
	if ( solid && outline && button.classList.contains( solid ) !== isActive ) {
		button.classList.replace(
			isActive ? outline : solid,
			isActive ? solid : outline
		);
	}
}

/**
 * Connects the core style buttons to the className of the selected block.
 *
 * @param {boolean}  isSelected    Whether the block is selected.
 * @param {string}   blockName     Block name.
 * @param {string}   className     The className attribute.
 * @param {Function} setAttributes Block setter.
 */
export function useHoverStyleButtons(
	isSelected,
	blockName,
	className,
	setAttributes
) {
	const registered = useSelect(
		( select ) => select( blocksStore ).getBlockStyles( blockName ),
		[ blockName ]
	);
	const {
		__unstableMarkNextChangeAsNotPersistent,
		__unstableMarkLastChangeAsPersistent,
	} = useDispatch( blockEditorStore );

	// Changes that didn't come from the buttons. Opening a block never changes it.
	const previous = useRef( className );
	useEffect( () => {
		const resolved = resolveStyles( previous.current, className );
		previous.current = resolved;
		if ( resolved !== className ) {
			__unstableMarkNextChangeAsNotPersistent?.();
			setAttributes( { className: resolved } );
		}
	}, [ className ] );

	const onSelect = useRef();
	onSelect.current = ( name ) => {
		setAttributes( {
			className:
				name === 'default'
					? clearStyles( className )
					: toggleStyle( className, name ),
		} );
		// Core merges changes of the same attribute: one undo step per click.
		__unstableMarkLastChangeAsPersistent?.();
	};

	useEffect( () => {
		if ( ! isSelected ) {
			return;
		}
		// Core adds "Default" itself, so its label needs the core translation.
		const blockStyles = [
			{ name: 'default', label: _x( 'Default', 'block style' ) },
			...( registered ?? [] ).filter( ( { name } ) => name !== 'default' ),
		];
		const active = getActiveStyles( className );
		let panel = null;

		const getItems = () =>
			panel ? [ ...panel.querySelectorAll( ITEM ) ] : [];
		const getName = ( item ) => {
			const name = item && getButtonStyle( item, blockStyles );
			return cells[ name ] ? name : undefined;
		};

		// Space and Enter arrive as click, too.
		const onClick = ( event ) => {
			const name = getName( event.target.closest( ITEM ) );
			if ( name ) {
				event.preventDefault();
				event.stopPropagation();
				onSelect.current( name );
			}
		};

		// WordPress 7.2+ selects a style on focus: only move the tab stop.
		const onFocus = ( event ) => {
			const current = event.target.closest( ITEM );
			if ( isComposite( current ) && getName( current ) ) {
				event.stopPropagation();
				getItems().forEach( ( item ) =>
					setAttribute( item, 'tabindex', item === current ? '0' : '-1' )
				);
			}
		};

		const onKeyDown = ( event ) => {
			const current = event.target.closest( ITEM );
			const name = getName( current );
			if (
				! name ||
				! isComposite( current ) ||
				! NAVIGATION_KEYS.includes( event.key ) ||
				event.ctrlKey ||
				event.metaKey ||
				event.altKey
			) {
				return;
			}
			event.preventDefault();
			event.stopPropagation();
			const isRTL = window.getComputedStyle( panel ).direction === 'rtl';
			const next = getNeighbour( cells, name, event.key, isRTL );
			getItems()
				.find( ( item ) => next && getName( item ) === next )
				?.focus();
		};

		const listeners = {
			click: onClick,
			focusin: onFocus,
			keydown: onKeyDown,
		};
		const listen = ( method ) =>
			Object.entries( listeners ).forEach( ( [ type, listener ] ) =>
				panel?.[ method ]( type, listener, true )
			);

		// A button without a cell, e.g. a style added by a theme, would end up
		// in a frame it doesn't belong to: then there are no frames.
		const applyLayout = ( items ) => {
			const isComplete = items.length > 0 && items.every( getName );
			panel.toggleAttribute( 'data-hgb-groups', isComplete );
			frames.forEach( ( rows, index ) =>
				panel.style.setProperty( `--hgb-frame-${ index }`, rows )
			);
			items.forEach( ( item ) => {
				const cell = cells[ getName( item ) ];
				if ( cell?.label ) {
					// The frames have no visible label.
					setAttribute( item, 'aria-description', cell.label );
				}
				item.toggleAttribute(
					'data-hgb-framed',
					isComplete && !! cell.label
				);
				item.style.gridArea = isComplete
					? `${ cell.row } / ${ cell.column } / auto / span ${ cell.span }`
					: '';
			} );
		};

		const apply = () => {
			const current = document.querySelector( PANEL );
			if ( current !== panel ) {
				buttonObserver.disconnect();
				listen( 'removeEventListener' );
				panel = current;
				listen( 'addEventListener' );
				if ( panel ) {
					buttonObserver.observe( panel, {
						attributes: true,
						subtree: true,
						attributeFilter: [
							'class',
							'role',
							'aria-checked',
							'aria-current',
						],
					} );
				}
			}
			if ( ! panel ) {
				return;
			}
			const items = getItems();
			applyLayout( items );
			if ( isComposite( items[ 0 ] ) ) {
				setAttribute( panel, 'role', 'group' );
			}
			items.forEach( ( item ) => {
				const name = getName( item );
				if ( ! name ) {
					return;
				}
				const isActive =
					name === 'default' ? ! active.length : active.includes( name );
				if ( isComposite( item ) ) {
					setAttribute( item, 'role', 'checkbox' );
					setAttribute( item, 'aria-checked', String( isActive ) );
					setVariant( items, item, isActive );
					return;
				}
				if ( item.classList.contains( 'is-active' ) !== isActive ) {
					item.classList.toggle( 'is-active', isActive );
				}
				setAttribute( item, 'aria-current', String( isActive ) );
			} );
		};

		// React only updates what changed in its own props, so the state is set
		// again whenever the panel is rendered anew.
		const buttonObserver = new window.MutationObserver( apply );
		const treeObserver = new window.MutationObserver( apply );
		apply();
		treeObserver.observe( document.body, { childList: true, subtree: true } );

		return () => {
			treeObserver.disconnect();
			buttonObserver.disconnect();
			listen( 'removeEventListener' );
		};
	}, [ isSelected, className, registered ] );
}
