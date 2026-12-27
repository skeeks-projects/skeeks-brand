<?php
/**
 * @link https://skeeks.com/
 * @copyright Copyright (c) 2010 SkeekS
 * @license https://cms.skeeks.com/license/
 * @author Semenov Alexander <semenov@skeeks.com>
 */

namespace skeeks\brand\widgets;

use skeeks\brand\assets\MascotSayAsset;
use yii\base\Widget;
use yii\helpers\Html;
use yii\helpers\Json;

/**
 * The mascot in his own place says a few phrases, one after another, word by word: a thank-you after a form, a last word of a window. He begins when the page asks:
 *
 * <?= MascotSay::widget([
 *     'lines' => [
 *         'thanks' => ['text' => 'Thank you! We have begun.', 'first' => 'idea'],                                  // first — the clip he meets the phrase with, before he speaks
 *         'bot'    => ['text' => 'Open our bot, I will write there.', 'end' => ['words' => 3, 'clip' => 'point']], // with the last words he shows something
 *     ],
 *     'voice' => ['thanks' => ['url' => $url, 'marks' => []]], // recordings by key, as in TalkScene; without one the phrase stays in text
 *     'sound' => ['on' => 'Listen', 'off' => 'Turn the sound off'],
 * ]) ?>
 *
 * var lamp = window.sxMascotSay(element);
 *     lamp.play(['thanks', 'bot'])  — says them, aloud when the sound of the page is on; lamp.play(ids, true) — all is written at once, nothing sounds
 *     lamp.tell('Any text', 'idea') — one more phrase, in text
 *     lamp.stop()                   — silence, everything he has begun is written to the end
 *
 * The choice of the sound is one for the page (`sx-scene-sound`): turned on in TalkScene or Companion, he speaks here too, and the other way about. No scripts: the first
 * phrase is seen; prefers-reduced-motion — the picture stands and the words come at once.
 */
class MascotSay extends Widget
{
    /** @var array[] key => text, first, end */
    public $lines = [];
    /** @var array[] */
    public $voice = [];
    /** @var string[] on, off */
    public $sound = ['on' => 'Послушать Скикси', 'off' => 'Выключить звук'];
    public $options = [];

    public function run()
    {
        MascotSayAsset::register($this->view);
        $lines = array_intersect_key($this->voice, $this->lines);
        $options = $this->options + ['data-sx-mascot-say' => Json::encode(['lines' => (object)$this->lines, 'voice' => (object)$lines, 'sound' => $this->sound])];
        Html::addCssClass($options, 'sx-mascot-say');

        return Html::tag('div', '<div class="sx-mascot-say__bubble"><p class="sx-mascot-say__full" aria-live="polite">'.Html::encode(reset($this->lines)['text'] ?? '').'</p><div class="sx-mascot-say__words" aria-hidden="true"></div></div>'
            .Mascot::widget(['options' => ['class' => 'sx-mascot-say__figure']])
            .Html::button('<i class="fas fa-volume-mute" aria-hidden="true"></i><span></span>', ['type' => 'button', 'class' => 'sx-mascot-say__sound', 'hidden' => true]), $options);
    }
}
