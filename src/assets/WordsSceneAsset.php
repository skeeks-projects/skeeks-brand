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
 * Words of a request become a site: the hero with a text field; registered by the WordsScene widget.
 */
class WordsSceneAsset extends AssetBundle
{
    public $sourcePath = __DIR__.'/src';

    public $css = ['css/words-scene.css'];

    public $js = ['js/words-scene.js'];

    public $depends = [MiniSiteAsset::class, DemoAsset::class];
}
