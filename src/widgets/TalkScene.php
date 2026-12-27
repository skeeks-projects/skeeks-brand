<?php
/**
 * @link https://skeeks.com/
 * @copyright Copyright (c) 2010 SkeekS
 * @license https://cms.skeeks.com/license/
 * @author Semenov Alexander <semenov@skeeks.com>
 */

namespace skeeks\brand\widgets;

use skeeks\brand\assets\TalkSceneAsset;
use yii\base\Widget;
use yii\helpers\Html;
use yii\helpers\Json;

/**
 * The first screen of a product with an assistant: the mascot greets the visitor and asks of his business, word after word, then points at the
 * buttons beside. The visitor is silent — the mascot goes on, his words crumble into points of light and come out as real works of the studio.
 *
 * <?= TalkScene::widget([
 *     'title'    => 'Просто поговорите. <em>И ваш сайт будет готов</em>',     // trusted HTML
 *     'lead'     => '…',
 *     'actions'  => '<a class="sx-btn" href="/request">…</a>',                // trusted HTML; the first one is what he points at
 *     'greeting' => ['hello' => 'Привет! …', 'ask' => 'Чем вы занимаетесь?'], // the last phrase is the question
 *     'call'     => ['start' => 'Начнём?'],                                   // said when he points
 *     'lines'    => ['tell' => 'Расскажите пару слов…'],                      // goes on with, one before every work
 *     'voice'    => ['hello' => ['url' => $url, 'marks' => [0, 640]]],        // recordings of the phrases by the same keys, any may be absent; marks — ms of every word, if known;
 *                                                                             // `intro` — the whole greeting in one recording, with the call at its end if the marks count it
 *     'sound'    => ['on' => 'Включить звук', 'voice' => 'Послушать', 'off' => 'Выключить звук'],
 *     'rounds'   => [['image' => $url, 'small' => $url800, 'name' => 'ТОНАР', 'what' => 'карьерные самосвалы', 'url' => 'https://…']],
 *     'note'     => 'Портфолио SkeekS',
 * ]) ?>
 *
 * The server draws the greeting. Without scripts, with prefers-reduced-motion or data saving it stays so, without the button of the sound;
 * without WebGL the works change each other by an ordinary fade. A page that turns a microphone on dispatches `sx-voice` {detail: {on}} on document.
 */
class TalkScene extends Widget
{
    public $title = '';
    public $lead = '';

    /** @var string Trusted HTML: links that work without scripts. */
    public $actions = '';

    /** @var array Attributes of the mascot: he may be pressed (a mouse and a finger; the keyboard has the buttons). */
    public $mascot = [];

    /** @var string[] key => phrase */
    public $greeting = [];

    /** @var string[] one key => phrase */
    public $call = [];

    /** @var string[] key => phrase */
    public $lines = [];

    /** @var array[] key => ['url' => address of a recording, 'marks' => int[]] */
    public $voice = [];

    /**
     * @var string[] The first visit, before the greeting: he asks to turn the sound on and shows the button. text, short — for a telephone, hello — what the
     * greeting begins with afterwards, if the sound is still off (he has greeted already). Asked once in a browser and never when the sound has been chosen.
     */
    public $ask = [];

    /** @var string[] Words of the button: on, voice (when there are recordings), off. */
    public $sound = [];

    /** @var array[] Works are 1200×750, small ones — 800×500. */
    public $rounds = [];

    public $note = '';

    public function run()
    {
        TalkSceneAsset::register($this->view);
        $corners = '';
        foreach (['left:0;top:0', 'right:0;top:0', 'left:0;bottom:0', 'right:0;bottom:0'] as $place) {
            $corners .= '<b class="sx-talk-scene__corner" style="'.$place.'"></b>';
        }

        $phrases = [];
        foreach ($this->greeting as $id => $phrase) {
            $phrases[] = Html::tag($id === array_key_last($this->greeting) ? 'strong' : 'span', Html::encode($phrase), ['data-say' => $id]);
        }

        return Html::tag('section',
            '<canvas class="sx-talk-scene__light" aria-hidden="true"></canvas>'
            .Html::script(Json::htmlEncode(['rounds' => $this->rounds, 'greeting' => (object)$this->greeting, 'call' => $this->call, 'lines' => $this->lines, 'ask' => $this->ask ?: null, 'voice' => (object)$this->voice, 'sound' => $this->sound, 'note' => $this->note]), ['type' => 'application/json'])
            .'<div class="sx-wrap sx-talk-scene__grid" data-sx-demo="sx-talk-scene">'
            .'<div class="sx-talk-scene__copy"><h1>'.$this->title.'</h1>'.Html::tag('p', Html::encode($this->lead), ['class' => 'sx-lead'])
            .'<div class="sx-talk-scene__actions">'.$this->actions.'</div></div>'
            .'<div class="sx-talk-scene__stage is-hello"><div class="sx-talk-scene__window"><img class="sx-talk-scene__shot is-off" width="1200" height="750" alt="" hidden>'.$corners.'</div>'
            .Mascot::widget(['options' => $this->mascot + ['class' => 'sx-talk-scene__mascot'.($this->mascot ? ' is-live' : '')]])
            .'<div class="sx-talk-scene__words"><p class="sx-talk-scene__say">'.implode(' ', $phrases).'</p>'
            // The words come one by one, but not before the scene has woken up: till then the bubble waits. No scene in five seconds — CSS shows it.
            .Html::script("(function(s,c){if(!matchMedia('(prefers-reduced-motion:reduce)').matches&&!(c&&c.saveData))s.classList.add('is-waiting')}(document.currentScript.previousElementSibling,navigator.connection))")
            .Html::button('<i class="fas fa-volume-up" aria-hidden="true"></i><span></span>', ['type' => 'button', 'class' => 'sx-talk-scene__sound', 'hidden' => true]).'</div>'
            .'<p class="sx-talk-scene__note is-off"><a class="sx-talk-scene__link" href="'.Html::encode($this->rounds[0]['url'] ?? '').'" target="_blank" rel="noopener">'.Html::encode($this->note).': <strong></strong><span></span></a></p>'
            .'</div></div>',
            ['class' => 'sx-talk-scene', 'data-sx-live' => true]);
    }
}
