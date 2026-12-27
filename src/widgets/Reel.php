<?php
/**
 * @link https://skeeks.com/
 * @copyright Copyright (c) 2010 SkeekS
 * @license https://cms.skeeks.com/license/
 * @author Semenov Alexander <semenov@skeeks.com>
 */

namespace skeeks\brand\widgets;

use skeeks\brand\assets\ReelAsset;
use yii\base\Widget;
use yii\helpers\Html;

/**
 * A quiet button with the length of a vertical video; the video opens over the page, aloud, at once.
 *
 * <?= Reel::widget([
 *     'video'    => $url,                             // mp4; empty — there is no button at all
 *     'poster'   => $webp,                            // both may be absent
 *     'captions' => $vtt,
 *     'seconds'  => 37,
 *     'label'    => 'Посмотреть, как это работает',
 *     'short'    => 'Ролик',                          // the word seen on a telephone; a screen reader hears the whole label everywhere
 *     'title'    => 'Как это работает',               // name of the window for a screen reader
 *     'action'   => '<a class="sx-btn" href="/request">Начать разговор</a>',   // trusted HTML: what is offered in the end
 * ]) ?>
 *
 * Without scripts it is an ordinary link to the file. The window is a `dialog`: everything of the page that is silent under a dialog is silent under it
 * too, and the choice of the sound of the page is not touched. A press on the action closes the window first and is then done by the page.
 */
class Reel extends Widget
{
    public $video = '';
    public $poster = '';
    public $captions = '';

    /** @var int */
    public $seconds = 0;

    public $label = 'Посмотреть, как это работает';

    /** @var string Seen instead of the label where there is little room (up to 575 px); empty — the label is seen everywhere. */
    public $short = '';

    public $title = 'Как это работает';

    /** @var string Trusted HTML: one link or button. */
    public $action = '';

    /** @var bool Are the captions shown at once. A video with words drawn in it does not need them. */
    public $captionsOn = false;

    public $options = [];

    public function run()
    {
        if (!$this->video) {
            return '';
        }
        ReelAsset::register($this->view);
        $options = $this->options + ['href' => $this->video, 'data-sx-reel' => $this->id];
        Html::addCssClass($options, 'sx-reel-open');
        $time = $this->seconds ? sprintf('%d:%02d', intdiv($this->seconds, 60), $this->seconds % 60) : '';

        return Html::tag('a', '<i class="fas fa-play" aria-hidden="true"></i><span class="sx-reel-label">'.Html::encode($this->label).'</span>'
                .($this->short ? '<span class="sx-reel-short" aria-hidden="true">'.Html::encode($this->short).'</span>' : '')
                .($time ? '<small><span class="sx-reel-hidden">, длина ролика </span>'.$time.'</small>' : ''), $options)
            // A template is inert: nothing in it is fetched.
            .Html::tag('template', $this->window(), ['data-sx-reel-window' => $this->id]);
    }

    private function window(): string
    {
        $button = static fn(string $name, string $icon, string $label, array $more = []) => Html::button('<i class="fas fa-'.$icon.'" aria-hidden="true"></i>', $more + ['type' => 'button', 'data-reel' => $name, 'aria-label' => $label, 'title' => $label]);

        return Html::tag('dialog',
            '<div class="sx-reel__frame">'
            .Html::tag('video', $this->captions ? Html::tag('track', '', ['kind' => 'captions', 'srclang' => 'ru', 'label' => 'Русские', 'data-src' => $this->captions]) : '', ['playsinline' => true, 'preload' => 'auto', 'data-src' => $this->video, 'data-poster' => $this->poster ?: null, 'tabindex' => -1])
            .'<div class="sx-reel__wait" role="status"><i></i><span></span></div>'
            .'<p class="sx-reel__words" aria-hidden="true" hidden></p>'
            .'<button type="button" class="sx-reel__big" data-reel="big" aria-label="Смотреть" hidden><i class="fas fa-play" aria-hidden="true"></i></button>'
            .'<div class="sx-reel__bar">'
            .$button('play', 'pause', 'Пауза')
            .'<input type="range" min="0" max="100" step="0.1" value="0" aria-label="Перемотка" data-reel="seek"><output data-reel="time" aria-hidden="true"></output>'
            .($this->captions ? $button('captions', 'closed-captioning', 'Субтитры', ['aria-pressed' => $this->captionsOn ? 'true' : 'false']) : '')
            .$button('sound', 'volume-up', 'Выключить звук ролика')
            .'</div>'
            .'<div class="sx-reel__end" hidden><p class="sx-reel__fail" role="alert"></p>'.$this->action.'<button type="button" class="sx-reel__again" data-reel="again"><i class="fas fa-redo" aria-hidden="true"></i><span>Смотреть ещё раз</span></button></div>'
            .$button('close', 'times', 'Закрыть', ['class' => 'sx-reel__close'])
            .'</div>',
            ['class' => 'sx-reel', 'aria-label' => $this->title, 'tabindex' => -1]);
    }
}
