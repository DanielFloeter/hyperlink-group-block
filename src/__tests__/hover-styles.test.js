import {
	HOVER_STYLES,
	clearStyles,
	getActiveStyles,
	getLayout,
	getNeighbour,
	resolveStyles,
	toggleStyle,
} from '../hover-styles';

const LIFT = 'is-style-hgb-hover-lift';
const SKEW = 'is-style-hgb-hover-skew';
const WAVE = 'is-style-hgb-line-wave';

describe( 'hover styles', () => {
	it( 'has 13 styles with unique names', () => {
		expect( new Set( HOVER_STYLES.map( ( { name } ) => name ) ).size ).toBe( 13 );
	} );

	it( 'combines both groups and keeps other classes', () => {
		const className = toggleStyle( `my-class ${ LIFT }`, 'hgb-line-wave' );
		expect( className ).toBe( `my-class ${ LIFT } ${ WAVE }` );
		expect( getActiveStyles( className ) ).toEqual( [
			'hgb-hover-lift',
			'hgb-line-wave',
		] );
	} );

	it( 'replaces the style of the same group', () => {
		expect( toggleStyle( `${ LIFT } ${ WAVE }`, 'hgb-hover-skew' ) ).toBe(
			`${ WAVE } ${ SKEW }`
		);
	} );

	it( 'removes the active style', () => {
		expect( toggleStyle( LIFT, 'hgb-hover-lift' ) ).toBeUndefined();
	} );

	it( 'removes both styles, but no unknown ones', () => {
		expect( clearStyles( `a ${ LIFT } is-style-theme ${ WAVE }` ) ).toBe(
			'a is-style-theme'
		);
	} );

	it( 'resolves changes made outside of the buttons', () => {
		// "Reset" of core: replaces the first style only.
		expect(
			resolveStyles( `a ${ LIFT } ${ WAVE }`, `a ${ WAVE } is-style-default` )
		).toBe( 'a' );
		expect( resolveStyles( LIFT, `${ LIFT } ${ SKEW }` ) ).toBe( SKEW );
		// Nothing to do, nothing changed.
		expect( resolveStyles( LIFT, `${ LIFT }  ${ WAVE }` ) ).toBe(
			`${ LIFT }  ${ WAVE }`
		);
		expect( resolveStyles( undefined, undefined ) ).toBeUndefined();
	} );

	it( 'places the buttons in two frames', () => {
		const { cells, frames } = getLayout();
		expect( frames ).toEqual( [ '2 / 6', '6 / 9' ] );
		expect( cells[ 'hgb-line-wave' ] ).toMatchObject( { row: 8, span: 2 } );
	} );

	it( 'moves through the grid with the arrow keys', () => {
		const { cells } = getLayout();
		const go = ( name, key, isRTL ) => getNeighbour( cells, name, key, isRTL );
		expect( go( 'default', 'ArrowDown' ) ).toBe( 'hgb-hover-lift' );
		expect( go( 'default', 'ArrowUp' ) ).toBeUndefined();
		expect( go( 'hgb-hover-frame', 'ArrowDown' ) ).toBe( 'hgb-line-cover' );
		expect( go( 'hgb-line-double', 'ArrowDown' ) ).toBe( 'hgb-line-wave' );
		expect( go( 'hgb-hover-push', 'ArrowRight', true ) ).toBe( 'hgb-hover-lift' );
		expect( go( 'hgb-hover-lift', 'End' ) ).toBe( 'hgb-line-wave' );
	} );
} );
