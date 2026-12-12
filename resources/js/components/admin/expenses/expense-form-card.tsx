import { useState } from 'react';
import { AdminCard } from '@/components/admin/admin-card';
import { MoneyInput } from '@/components/admin/sales/money-input';
import { expenseCategories } from '@/components/admin/sample-expenses';
import type { ExpenseCategory } from '@/components/admin/sample-expenses';
import { sampleToday } from '@/components/admin/sample-transactions';
import { Button } from '@/components/ui/button';
import { Chip } from '@/components/ui/chip';
import { DatePicker } from '@/components/ui/date-picker';
import { Input } from '@/components/ui/input';
import { formatMediumDate } from '@/lib/date';

/**
 * "Catat pengeluaran" panel (380 px, right column of the final; a permanent
 * panel, not a modal): category chips, date, amount, short description and
 * "Simpan pengeluaran". Local state only. **Nothing is saved**: the save
 * button is disabled (no persistence, no simulated success). No required
 * fields, categories beyond the drawn seven, payment methods or receipts.
 */
export function ExpenseFormCard() {
    const [category, setCategory] = useState<ExpenseCategory>('Polybag');
    const [date, setDate] = useState<Date>(sampleToday);
    const [amount, setAmount] = useState(0);
    const [description, setDescription] = useState('');

    return (
        <AdminCard aria-labelledby="expense-form-title" className="w-full shrink-0 lg:w-95">
            <form onSubmit={(event) => event.preventDefault()}>
                <h2 id="expense-form-title" className="text-h2 text-content">Catat pengeluaran</h2>
                <p className="mt-1 text-caption text-content-muted">Cukup empat isian, langsung masuk laporan.</p>
                <fieldset className="mt-4">
                    <legend className="text-label text-content">Kategori</legend>
                    <div className="mt-1 flex flex-wrap gap-x-2">
                        {expenseCategories.map((name) => (
                            <Chip key={name} selected={name === category} onClick={() => setCategory(name)}>{name}</Chip>
                        ))}
                    </div>
                </fieldset>
                <div className="mt-3">
                    <p id="expense-date-label" className="text-label text-content">Tanggal</p>
                    <DatePicker aria-labelledby="expense-date-label" iconPosition="none" className="mt-2" value={date} onChange={setDate} formatDate={formatMediumDate} />
                    <p className="mt-2 text-caption text-content-muted">Hari ini</p>
                </div>
                <div className="mt-4">
                    <label htmlFor="expense-amount" className="text-label text-content">Nominal</label>
                    <MoneyInput id="expense-amount" className="mt-2" placeholder="Rp" value={amount} onValueChange={setAmount} />
                    <p className="mt-2 text-caption text-content-muted">Contoh: 250000</p>
                </div>
                <div className="mt-4">
                    <label htmlFor="expense-description" className="text-label text-content">Keterangan singkat</label>
                    <Input id="expense-description" className="mt-2" placeholder="Contoh: polybag 15×20, 1.000 lembar" value={description} onChange={(event) => setDescription(event.target.value)} />
                    <p className="mt-2 text-caption text-content-muted">Biar mudah dicari lagi</p>
                </div>
                <Button className="mt-4 w-full" disabled>Simpan pengeluaran</Button>
            </form>
        </AdminCard>
    );
}
