<?php
/**
 * @link https://skeeks.com/
 * @copyright Copyright (c) 2010 SkeekS
 * @license https://cms.skeeks.com/license/
 * @author Semenov Alexander <semenov@skeeks.com>
 */

namespace skeeks\brand\assets;

use yii\web\AssetBundle;

/**
 * Edits of a site by words: a short talk and the site that changes; registered by the WordEdits widget.
 */
class WordEditsAsset extends AssetBundle
{
    public $sourcePath = __DIR__.'/src';

    public $css = ['css/word-edits.css'];

    public $js = ['js/word-edits.js'];

    public $depends = [MiniSiteAsset::class, DemoAsset::class];
}
