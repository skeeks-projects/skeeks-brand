<?php
/**
 * @link https://skeeks.com/
 * @copyright Copyright (c) 2010 SkeekS
 * @license https://cms.skeeks.com/license/
 * @author Semenov Alexander <semenov@skeeks.com>
 */

namespace skeeks\brand\widgets;

use skeeks\brand\assets\WordEditsAsset;
use yii\base\Widget;
use yii\helpers\Html;

/**
 * «Edit the site by words»: a short talk and the site that changes after every answer. Two parts of one scene, the page puts them
 * where it wants inside one data-sx-demo="sx-word-edits" element of a data-sx-live section:
 *
 * <div data-sx-demo="sx-word-edits"><div>… <?= $edits->talk() ?></div><?= $edits->window() ?></div>
 *
 * with $edits = new WordEdits(['view' => $this, 'site' => […], 'steps' => [
 *     ['ask' => 'Сделай заголовок крупнее', 'answer' => 'Готово', 'mark' => 'head', 'vars' => ['title-scale' => 1.3]],
 *     ['ask' => 'Добавь часы', 'answer' => 'Поставил вниз', 'mark' => 'hours', 'show' => 'hours'],
 * ]]);
 *
 * `show` — a slot that appears with the step, `vars` — variables of MiniSite that change, `mark` — the slot that is outlined.
 * Without motion the talk stands as text and the site as after the last step.
 */
class WordEdits extends Widget
{
    /** @var array The site of MiniSite before the edits. */
    public $site = [];

    /** @var array[] ask, answer, mark, show, vars */
    public $steps = [];

    public function talk(): string
    {
        WordEditsAsset::register($this->view);
        $talk = '';
        foreach ($this->steps as $step) {
            $talk .= Html::tag('p', Html::encode($step['ask']), ['class' => 'sx-talk__ask']).Html::tag('p', Html::encode($step['answer']), ['class' => 'sx-talk__answer']);
        }
        return MiniSite::json(['site' => MiniSite::data($this->site), 'steps' => array_values($this->steps)]).'<div class="sx-talk">'.$talk.'</div>';
    }

    public function window(): string
    {
        $site = $this->site;
        foreach ($this->steps as $step) {
            $site['vars'] = ($step['vars'] ?? []) + ($site['vars'] ?? []);
        }
        return MiniSite::widget(['site' => $site, 'options' => ['class' => 'sx-word-edits__window']]);
    }
}
