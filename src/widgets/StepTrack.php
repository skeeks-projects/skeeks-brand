<?php
/**
 * @link https://skeeks.com/
 * @copyright Copyright (c) 2010 SkeekS
 * @license https://cms.skeeks.com/license/
 * @author Semenov Alexander <semenov@skeeks.com>
 */

namespace skeeks\brand\widgets;

use skeeks\brand\assets\StepTrackAsset;
use yii\base\Widget;
use yii\helpers\Html;

/**
 * Steps of one way as large cards: a sign, a number, a small living picture, a title and a text; a light runs along the line from one to the next.
 *
 * <?= StepTrack::widget(['steps' => [
 *     ['icon' => 'fas fa-comments', 'tone' => 'lime', 'scene' => 'talk', 'title' => 'Вы рассказываете', 'text' => '…'],
 *     ['icon' => 'fas fa-layer-group', 'tone' => 'gold', 'scene' => 'build', 'title' => '…', 'text' => '…'],
 *     ['icon' => 'fas fa-heart', 'tone' => 'cyan', 'scene' => 'ready', 'title' => '…', 'text' => '…'],
 * ]]) ?>
 *
 * Scenes: talk (a message, a voice, a link), build (a page of blocks), ready (a site and a mark of liking); they are drawn by CSS, without words and figures.
 * The wave starts when the block holds the middle of the screen; a pointer or the focus keeps it on a card. Without scripts and with prefers-reduced-motion
 * everything is in its place and the line is full.
 */
class StepTrack extends Widget
{
    /** Pictures: what they are made of, in the order of coming. */
    private const SCENES = [
        'talk' => '<b class="is-words"><i></i><i></i></b><b class="is-voice"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></b><b class="is-link"><u class="fas fa-link"></u><i></i></b>',
        'build' => '<b class="is-frame"><i></i><i></i><i></i><i></i><i></i><i></i></b>',
        'ready' => '<b class="is-frame"><i></i><i></i><i></i><i></i><i></i><i></i></b><b class="is-like"><u class="fas fa-heart"></u></b>',
    ];

    /** @var array[] icon, tone (a tone of the platform), scene, title, text — text may hold HTML */
    public $steps = [];
    /** @var int|null The step that goes on now, from 0: a short line of the way instead of cards — signs and titles, what is behind is ticked off. No scenes, no wave. */
    public $now;
    public $options = [];

    public function run()
    {
        StepTrackAsset::register($this->view);
        if ($this->now !== null) {
            return $this->short();
        }
        $list = '';
        foreach ($this->steps as $n => $step) {
            $scene = $step['scene'] ?? '';
            $list .= Html::tag('li', '<span class="sx-step-track__node" aria-hidden="true"><i class="'.Html::encode($step['icon']).'"></i></span><span class="sx-step-track__line" aria-hidden="true"><i></i></span>'
                .'<div class="sx-step-track__card">'.(isset(self::SCENES[$scene]) ? '<span class="sx-step-track__scene is-'.$scene.'" aria-hidden="true">'.self::SCENES[$scene].'</span>' : '')
                .'<span class="sx-step-track__number" aria-hidden="true">'.sprintf('%02d', $n + 1).'</span><h3>'.Html::encode($step['title']).'</h3><p>'.$step['text'].'</p></div>', ['data-sx-tone' => $step['tone'] ?? null]);
        }
        $options = $this->options + ['data-sx-step-track' => true, 'style' => '--steps:'.count($this->steps)];
        Html::addCssClass($options, 'sx-step-track');

        return Html::tag('ol', $list, $options);
    }

    private function short(): string
    {
        $list = '';
        foreach ($this->steps as $n => $step) {
            $past = $n < $this->now;
            $list .= Html::tag('li', '<span class="sx-step-track__node" aria-hidden="true"><i class="'.Html::encode($past ? 'fas fa-check' : $step['icon']).'"></i></span><span class="sx-step-track__line" aria-hidden="true"><i></i></span>'
                .'<strong>'.Html::encode($step['title']).'</strong>', ['data-sx-tone' => $step['tone'] ?? null, 'class' => $past ? 'is-past' : ($n === $this->now ? 'is-active' : null), 'aria-current' => $n === $this->now ? 'step' : null]);
        }
        $options = $this->options + ['style' => '--steps:'.count($this->steps)];
        Html::addCssClass($options, 'sx-step-track is-short');

        return Html::tag('ol', $list, $options);
    }
}
