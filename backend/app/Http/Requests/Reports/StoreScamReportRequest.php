<?php

namespace App\Http\Requests\Reports;

use Illuminate\Foundation\Http\FormRequest;

class StoreScamReportRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * @return array<string, list<string>>
     */
    public function rules(): array
    {
        return [
            'report_type' => ['required', 'string', 'in:url,message,email'],
            'payload' => ['required', 'string', 'min:1', 'max:10000'],
            'user_notes' => ['nullable', 'string', 'max:2000'],
            'scan_id' => ['nullable', 'integer', 'exists:scans,id'],
        ];
    }
}
