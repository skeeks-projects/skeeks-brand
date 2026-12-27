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
 * Steps as large living cards; registered by the StepTrack widget.
 */
class StepTrackAsset extends AssetBundle
{
    public $sourcePath = __DIR__.'/src';

    public $css = ['css/step-track.css'];

    public $js = ['js/step-track.js'];

    public $depends = [ToneAsset::class];
}
