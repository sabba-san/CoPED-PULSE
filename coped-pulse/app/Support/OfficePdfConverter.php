<?php

namespace App\Support;

use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\Process\ExecutableFinder;
use Symfony\Component\Process\Process;
use Throwable;

/**
 * Creates a PDF copy of an uploaded PowerPoint/Word file (stored next to it as
 * "<file>.pdf") so the browser can preview it. Does nothing when LibreOffice is missing.
 */
class OfficePdfConverter
{
    private const EXTENSIONS = ['ppt', 'pptx', 'doc', 'docx'];

    public static function convert(string $relativePath, string $disk = 'public'): bool
    {
        if (! in_array(strtolower(pathinfo($relativePath, PATHINFO_EXTENSION)), self::EXTENSIONS, true)) {
            return false;
        }

        $binary = (new ExecutableFinder)->find('soffice') ?? (new ExecutableFinder)->find('libreoffice');

        if (! $binary) {
            return false;
        }

        $storage = Storage::disk($disk);
        $source = $storage->path($relativePath);
        $outDir = sys_get_temp_dir().'/office-pdf-'.uniqid();

        try {
            mkdir($outDir, 0775, true);
            $process = new Process([$binary, '--headless', '--convert-to', 'pdf', '--outdir', $outDir, $source], null, ['HOME' => $outDir]);
            $process->setTimeout(120)->run();

            $generated = $outDir.'/'.pathinfo($source, PATHINFO_FILENAME).'.pdf';

            if (! $process->isSuccessful() || ! is_file($generated)) {
                return false;
            }

            return copy($generated, $source.'.pdf');
        } catch (Throwable $e) {
            Log::warning('Office to PDF conversion failed: '.$e->getMessage());

            return false;
        } finally {
            foreach (glob($outDir.'/*') ?: [] as $leftover) {
                @unlink($leftover);
            }
            @rmdir($outDir);
        }
    }
}
