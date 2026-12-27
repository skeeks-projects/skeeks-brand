<?php
/**
 * @link https://skeeks.com/
 * @copyright Copyright (c) 2010 SkeekS
 * @license https://cms.skeeks.com/license/
 * @author Semenov Alexander <semenov@skeeks.com>
 */

namespace skeeks\brand\widgets;

use skeeks\brand\assets\CompanionAsset;
use yii\base\Widget;
use yii\helpers\Html;
use yii\helpers\Json;

/**
 * The mascot goes with the visitor down the page: when TalkScene is left behind, he flies out of it from place to place, and to the corner where a
 * section has no place for him. Of every section he says a word, once in a visit. He is a button all the way; what a press does is the business of the site (`options`).
 *
 * <?= Companion::widget([
 *     'label'   => 'Поговорить со Скикси',
 *     'options' => ['data-my-talk' => true],
 *     'blocks'  => [
 *         ['in' => '#talk', 'at' => '#talk .my-seat', 'say' => 'Я спрашиваю по одному вопросу.', 'voice' => 'talk'], // takes the box of the element
 *         ['in' => '.my-footer', 'over' => '.my-footer a', 'width' => 130, 'clip' => 'point-down', 'say' => '…'],      // stands over the element, from 992 pixels up
 *         ['in' => '#how', 'say' => ['One.', 'Two. Shall we?'], 'voice' => ['how-1', 'how-2'], 'end' => ['words' => 2, 'at' => '.my-start', 'else' => 'hello']], // one after another; with the last words he shows a button; no `at` — always the clip `else`
 *         ['in' => '#price', 'say' => '…'],                                                                            // from the corner
 *     ],
 *     'voice'   => ['talk' => ['url' => $url, 'marks' => []]],
 *     'sound'   => ['on' => 'Послушать Скикси', 'off' => 'Выключить звук'],
 *     'avoid'   => '.sx-btn,.my-price',
 * ]) ?>
 *
 * A place is an empty box of the page, or a still Mascot (`data-sx-perch`), who gives way to him and stays there without scripts. Only what is wholly on
 * the screen counts. The sound is one for the page: his button and the one of the scene change together; turned on in a section, he says the word of this section.
 * With prefers-reduced-motion he does not fly: a still picture in the corner, the stills of the page stay.
 */
class Companion extends Widget
{
    /** @var array[] in, at | over + width, clip, say, voice (a phrase or several), end */
    public $blocks = [];
    /** @var array[] Recordings by key, as in TalkScene. */
    public $voice = [];
    /** @var string Selector of what his words never cover: a price, a button. In the corner he stands aside from it too. */
    public $avoid = '';
    public $label = '';
    /** @var string[] Names of the button of the sound: on, off. It is beside him all the way when there are recordings. */
    public $sound = [];
    /** @var array Attributes of the button. */
    public $options = [];

    public function run()
    {
        CompanionAsset::register($this->view);
        $figure = Mascot::widget(['tag' => 'span', 'options' => ['class' => 'sx-companion__mascot']]);

        return '<canvas class="sx-companion-trail" aria-hidden="true" hidden></canvas>'
            .Html::tag('div', '<p class="sx-companion__say" aria-hidden="true"></p>'
                .Html::button($figure, $this->options + ['type' => 'button', 'class' => 'sx-companion__press', 'aria-label' => $this->label])
                .Html::button('<i class="fas fa-volume-mute" aria-hidden="true"></i><span></span>', ['type' => 'button', 'class' => 'sx-companion__sound', 'hidden' => true]),
                ['class' => 'sx-companion', 'hidden' => true, 'data-sx-companion' => Json::encode(['blocks' => $this->blocks, 'voice' => (object)$this->voice, 'avoid' => $this->avoid, 'sound' => $this->sound])]);
    }
}
