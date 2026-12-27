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
 * Sound of a scene (Web Audio, no libraries): window.sxSceneSound(recordings). Silent until the visitor asks; registered by the scene that sounds.
 */
class SceneSoundAsset extends AssetBundle
{
    public $sourcePath = __DIR__.'/src';

    public $js = ['js/scene-sound.js'];
}
