<?php
/**
 * @link https://skeeks.com/
 * @copyright Copyright (c) 2010 SkeekS
 * @license https://cms.skeeks.com/license/
 * @author Semenov Alexander <semenov@skeeks.com>
 */

namespace skeeks\brand\widgets;

use skeeks\brand\Products;
use yii\helpers\Html;
use yii\helpers\Url;

/**
 * The product mark «bulb + skeeks + name» as a link, for the header, the drawer and the footer of a product site:
 *
 * SiteHeader::widget(['product' => Products::SITE, 'brand' => ProductMark::link(Products::SITE, 'sx-site-header__logo'),
 *     'drawerBrand' => ProductMark::link(Products::SITE, 'sx-full-menu__logo'), …]);
 * SiteFooter::widget(['logo' => ProductMark::link(Products::SITE, 'sx-new-footer__logo'), …]);
 *
 * Styles are in ShellAsset, so a page needs the shared header. The accent of the stroke is the product's own.
 */
class ProductMark
{
    /**
     * @param string $product id of a product (Products)
     * @param string $class class of the place where the mark stands
     * @param string|array|null $url null — the main page of the site
     */
    public static function link(string $product, string $class, $url = null): string
    {
        $data = Products::get($product);
        $bulb = \Yii::$app->assetManager->publish(dirname(__DIR__, 2).'/brand/logos/sources/skeeks-footer-logo.png')[1];

        return Html::a(
            Html::img($bulb, ['class' => 'sx-product-brand__bulb', 'alt' => ''])
            .'<span class="sx-product-brand__text"><span class="sx-product-brand__endorsement">skeeks<span class="sx-product-brand__accent" aria-hidden="true"></span></span>'
            .'<span class="sx-product-brand__name">'.Html::encode(preg_replace('/^SkeekS\s+/u', '', $data['name'])).'</span></span>',
            $url === null ? Url::home() : $url,
            ['class' => $class.' sx-product-brand', 'aria-label' => $data['name'], 'style' => empty($data['accent']) ? null : '--sx-product-accent:'.$data['accent']]
        );
    }
}
