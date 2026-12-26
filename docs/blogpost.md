# Clickable WordPress Cards

You build cards in a WordPress Columns block or Query Loop grid, and one longer text is enough to break the row, because each card is only as tall as its content. And if you use a Group block for your cards, nothing happens on hover, so your visitors can't tell that they can click them. With Hyperlink Group Block you solve both in the editor: "Fill height" makes all your cards the same height, and 13 hover effects show your visitors that the whole card is a link. You don't have to write any CSS.

## Same Height and Hover Effects Without Custom CSS
Uneven cards make your row look unfinished, and if a card doesn't react on hover, your visitors may miss the link.

**Fill height.** Click the "Fill height" button in the block toolbar to stretch your card to the full height of its parent, for example a column. Your padding is included in this height. Turn the option on for every card in a row and they are all equally tall, no matter how much content you put in them.

**Card and heading hover effects.** You can choose from 13 hover effects in the Styles panel. They are divided into two groups, one for the whole card and one for underlining the heading:

![Examples of WordPress card hover effects and heading underlines](hover-effects.jpg)
*8 of the 13 hover effects: card effects at the top, heading underlines below.*

Visitors who navigate with the keyboard see the effects too, as soon as your card receives focus.

## How do I make a WordPress Group block clickable?

To make your WordPress Group block clickable, transform it into a Hyperlink Group Block and add your link. The Group block has no link option of its own. The free Hyperlink Group Block plugin wraps your whole group in one link, so your visitors get to the same page whether they click the image, the heading or the text.

## How do I add a hover effect to my card?

Select your card, open the Styles panel and click an effect. That's all, you don't need to write any code. You can use one effect per group and combine the two groups, for example Diagonal wipe with Double line. If you want the effect to match your site, choose your own colors in the block settings: "Background hover" for the card and the hover color of the link for the text. Your visitors don't have to load any extra JavaScript, because the effects only use CSS. And if your card contains a button or another link, both stay clickable: the button leads to its own page, the rest of the card to the link you set.

![Styles panel in the WordPress editor with Diagonal wipe and Double line selected, next to three combined hover effects](hover-effects-combined.jpg)
*Choose one card effect and one heading underline, for example Diagonal wipe with Double line.*

## How do I make cards in a WordPress Query Loop clickable?

Put the content of your post template, such as the featured image, title and excerpt, into a Hyperlink Group Block and turn on "Use link from Query Loop Block" in the block's "Link settings". You only set this up once, and every card in your Query Loop then leads to its own post. When you publish a new post, it gets a clickable card automatically. You can also use the block outside a Query Loop: for a teaser on your homepage, a card that presents a service, or a call-to-action box. In these cases, you enter the link yourself. And if you no longer need the link, you can transform the block back into a normal Group block and keep your content.
