<?php

namespace App\Reports;

use App\Support\BusinessDate;
use Illuminate\Validation\ValidationException;

/**
 * A report period resolved to an inclusive Asia/Jakarta date range.
 */
final class ReportRange
{
    public const PERIODS = ['daily', 'weekly', 'monthly', 'yearly', 'custom'];

    public function __construct(
        public readonly string $period,
        public readonly string $from,
        public readonly string $to,
    ) {
        if ($from > $to) {
            throw ValidationException::withMessages(['from' => 'Tanggal awal tidak boleh setelah tanggal akhir.']);
        }
    }

    /**
     * @param  array<string, mixed>  $input  validated query (period, date, month, year, from, to)
     *
     * @throws ValidationException
     */
    public static function fromInput(array $input): self
    {
        $period = in_array($input['period'] ?? null, self::PERIODS, true) ? $input['period'] : 'monthly';
        $today = BusinessDate::today();
        $date = self::validDate($input['date'] ?? null) ?? $today;

        switch ($period) {
            case 'daily':
                return new self('daily', $date, $date);
            case 'weekly':
                return new self('weekly', BusinessDate::startOfWeek($date), BusinessDate::endOfWeek($date));
            case 'yearly':
                $year = preg_match('/^\d{4}$/', (string) ($input['year'] ?? '')) === 1 ? (string) $input['year'] : substr($today, 0, 4);

                return new self('yearly', $year.'-01-01', $year.'-12-31');
            case 'custom':
                $from = self::validDate($input['from'] ?? null) ?? BusinessDate::startOfMonth($today);
                $to = self::validDate($input['to'] ?? null) ?? $today;

                if ($from > $to) {
                    throw ValidationException::withMessages(['from' => 'Tanggal awal tidak boleh setelah tanggal akhir.']);
                }

                return new self('custom', $from, $to);
            default:
                $month = preg_match('/^\d{4}-(0[1-9]|1[0-2])$/', (string) ($input['month'] ?? '')) === 1 ? (string) $input['month'] : substr($today, 0, 7);

                return new self('monthly', $month.'-01', BusinessDate::endOfMonth($month.'-01'));
        }
    }

    private static function validDate(mixed $value): ?string
    {
        return is_string($value) && preg_match('/^\d{4}-\d{2}-\d{2}$/', $value) === 1 && checkdate((int) substr($value, 5, 2), (int) substr($value, 8, 2), (int) substr($value, 0, 4)) ? $value : null;
    }

    /** Indonesian label of the range ("5 Des 2026", "30 Nov – 6 Des 2026", "Desember 2026", "2026"). */
    public function label(): string
    {
        $months = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];

        return match ($this->period) {
            'monthly' => $months[(int) substr($this->from, 5, 2) - 1].' '.substr($this->from, 0, 4),
            'yearly' => substr($this->from, 0, 4),
            default => $this->from === $this->to
                ? self::short($this->from, true)
                : self::short($this->from, substr($this->from, 0, 4) !== substr($this->to, 0, 4)).' – '.self::short($this->to, true),
        };
    }

    public static function short(string $date, bool $withYear = false): string
    {
        $months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

        return (int) substr($date, 8, 2).' '.$months[(int) substr($date, 5, 2) - 1].($withYear ? ' '.substr($date, 0, 4) : '');
    }
}
