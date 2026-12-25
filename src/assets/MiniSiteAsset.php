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
 * A small drawn site in a browser window; registered by the MiniSite widget and the scenes that
 * change it (WordsScene, WordEdits). window.sxMiniSite fills it from data.
 */
class MiniSiteAsset extends AssetBundle
{
    public $sourcePath = __DIR__.'/src';

    public $css = ['css/mini-site.css'];

    public $js = ['js/mini-site.js'];

    public $depends = [ToneAsset::class];
}
