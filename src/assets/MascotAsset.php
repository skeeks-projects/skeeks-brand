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
 * Skeeksi, the mascot: a still picture and five clips that come only when they are asked for; registered by the Mascot widget.
 */
class MascotAsset extends AssetBundle
{
    public $sourcePath = __DIR__.'/src';

    public $css = ['css/mascot.css'];

    public $js = ['js/mascot.js'];
}
