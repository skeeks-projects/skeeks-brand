<?php
/**
 * @link https://skeeks.com/
 * @copyright Copyright (c) 2010 SkeekS
 * @license https://cms.skeeks.com/license/
 * @author Semenov Alexander <semenov@skeeks.com>
 */

namespace skeeks\brand\widgets;

use skeeks\brand\assets\WordsSceneAsset;
use yii\base\Widget;
use yii\helpers\Html;

/**
 * The first screen of a product that builds sites: words fly out of a text field and become a site, then the visitor types his own
 * and sees a sketch of them. The sketch is drawn in the browser from the words, nothing is sent anywhere.
 *
 * <?= WordsScene::widget([
 *     'examples' => [[                         // sites of MiniSite; `words` instead of `slots`
 *         'look' => 'split', 'address' => 'zerno', 'photo' => $url, 'vars' => […], 'slots' => ['phone' => '…'],
 *         'words' => [['Пекарня '], ['«Зерно»', 'name', 'Зерно'], ['. Печём ночью']],   // [text, slot, text of the slot when it differs]
 *     ]],
 *     'zone'   => '.example.ru',
 *     'form'   => ['action' => '/request', 'id' => 'request', 'name' => 'text', 'max' => 3000, 'hidden' => $csrf, 'submit' => 'Собрать сайт'],
 *     'label'  => 'Опишите, какой нужен сайт',
 *     'voice'  => ['start' => 'Наговорить', 'stop' => 'Слушаю… Готово', 'denied' => 'Нет доступа к микрофону'],   // null — no button
 * ]) ?>
 *
 * Stands inside a section with data-sx-live. The form is an ordinary one: without scripts it is sent to `action`. The voice is
 * recognised by the browser; where it cannot, there is no button. Buttons of the site go to `actions` (trusted HTML).
 */
class WordsScene extends Widget
{
    /** @var array[] The first example is drawn on the server. */
    public $examples = [];

    /** @var string The end of the address in the window. */
    public $zone = '';

    /** @var array action, id, name, max, value, hidden (trusted HTML: CSRF and hidden fields), submit */
    public $form = [];

    /** @var string Accessible name of the text field. */
    public $label = '';

    /** @var array|null Words of the voice button: start, stop, denied; null — no voice. */
    public $voice;

    /** @var string Trusted HTML after the voice button. */
    public $actions = '';

    /** @var string Shown in the window when an example is finished. */
    public $badge = '';

    /** @var array Words of the visitor's own sketch while he has not said them: name, head, cta, address, badge. */
    public $own = [];

    public function run()
    {
        WordsSceneAsset::register($this->view);

        $examples = [];
        foreach (array_values($this->examples) as $example) {
            $words = $example['words'] ?? [];
            foreach ($words as $word) {
                if (isset($word[1])) {
                    $example['slots'][$word[1]] = $word[2] ?? $word[0];
                }
            }
            $examples[] = MiniSite::data($example + ['zone' => $this->zone]) + ['words' => $words];
        }
        $form = $this->form + ['action' => '', 'id' => $this->id, 'name' => 'text', 'max' => 3000, 'value' => '', 'hidden' => '', 'submit' => 'Отправить'];
        $first = implode('', array_column($examples[0]['words'] ?? [], 0));
        $field = $form['id'].'-text';
        $own = $this->own + ['name' => 'Ваше название', 'head' => 'Здесь появится ваш сайт', 'cta' => 'Связаться', 'address' => 'ваше-дело', 'badge' => ''];

        return Html::tag('div',
            MiniSite::json(['examples' => $examples, 'own' => $own])
            .'<div class="sx-words__glow" aria-hidden="true"></div>'
            .'<div class="sx-words__stage">'.MiniSite::widget(['site' => $examples[0] ?? [], 'badge' => $this->badge ?: ' ', 'options' => ['class' => 'sx-words__window']]).'</div>'
            .Html::beginTag('form', ['class' => 'sx-words__form', 'action' => $form['action'], 'method' => 'post', 'id' => $form['id']])
            .$form['hidden']
            .Html::label(Html::encode($this->label), $field, ['class' => 'sx-words__label'])
            .'<div class="sx-words__field"><div class="sx-words__ghost" aria-hidden="true" hidden></div>'
            .Html::textarea($form['name'], $form['value'], ['id' => $field, 'rows' => 3, 'maxlength' => $form['max'], 'required' => true, 'placeholder' => $first, 'data-sx-words-text' => true])
            .'</div><div class="sx-words__row">'
            .($this->voice === null ? '' : Html::button('<i class="fas fa-microphone" aria-hidden="true"></i><span>'.Html::encode($this->voice['start']).'</span>',
                ['type' => 'button', 'class' => 'sx-words__add', 'hidden' => true, 'data-sx-words-voice' => true, 'data-stop' => $this->voice['stop'], 'data-denied' => $this->voice['denied'] ?? '']))
            .$this->actions
            .Html::submitButton(Html::encode($form['submit']), ['class' => 'sx-btn'])
            .'</div><p class="sx-words__status" role="status" hidden></p>'
            .Html::endTag('form'),
            ['class' => 'sx-words', 'data-sx-demo' => 'sx-words']);
    }
}
