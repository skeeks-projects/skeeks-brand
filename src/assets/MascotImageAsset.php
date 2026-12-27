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
 * Pictures of the mascot: published apart, so that no page publishes them without him.
 */
class MascotImageAsset extends AssetBundle
{
    public $sourcePath = __DIR__.'/mascot';
}
