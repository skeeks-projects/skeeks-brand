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
 * The first screen "a talk becomes a site"; registered by the TalkScene widget.
 */
class TalkSceneAsset extends AssetBundle
{
    public $sourcePath = __DIR__.'/src';

    public $css = ['css/talk-scene.css'];

    public $js = ['js/talk-scene.js'];

    public $depends = [PointsAsset::class, MascotAsset::class, SceneSoundAsset::class, DemoAsset::class];
}
