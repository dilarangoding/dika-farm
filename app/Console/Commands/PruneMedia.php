<?php

namespace App\Console\Commands;

use App\Support\MediaStorage;
use Illuminate\Console\Command;

class PruneMedia extends Command
{
    protected $signature = 'media:prune';

    protected $description = 'Delete uploaded images older than 24 hours that no record references';

    public function handle(MediaStorage $media): int
    {
        $this->info('Berkas yatim dihapus: '.$media->prune());

        return self::SUCCESS;
    }
}
