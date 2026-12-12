<?php

/*
 * Guards the rule "no presentation fixture ships in production code paths":
 * the deleted fixture modules must not be imported by pages or layouts.
 */
test('no page or layout imports a presentation fixture module', function () {
    $forbidden = ['sample-articles', 'sample-testimonials', 'sample-transactions', 'sample-expenses', 'report-fixtures', 'gallery-content', 'sample-products'];
    $offenders = [];

    foreach ([resource_path('js/pages/admin'), resource_path('js/pages/public'), resource_path('js/layouts'), resource_path('js/components/admin'), resource_path('js/components/public')] as $dir) {
        foreach (new RecursiveIteratorIterator(new RecursiveDirectoryIterator($dir)) as $file) {
            if (! in_array($file->getExtension(), ['ts', 'tsx'], true)) {
                continue;
            }

            $source = file_get_contents($file->getPathname());
            foreach ($forbidden as $module) {
                if (preg_match('#from [\'"][^\'"]*/'.preg_quote($module, '#').'[\'"]#', $source) === 1) {
                    $offenders[] = str_replace(base_path().'/', '', $file->getPathname()).' → '.$module;
                }
            }
        }
    }

    expect($offenders)->toBe([]);
})->group('fixture-removal');
