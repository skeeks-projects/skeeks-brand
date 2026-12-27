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
 * The mascot says a phrase or two where he stands; registered by the MascotSay widget.
 */
class MascotSayAsset extends AssetBundle
{
    public $sourcePath = __DIR__.'/src';

    public $css = ['css/mascot-say.css'];

    public $js = ['js/mascot-say.js'];

    public $depends = [MascotAsset::class, SceneSoundAsset::class];
}
