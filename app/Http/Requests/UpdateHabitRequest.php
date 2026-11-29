<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateHabitRequest extends FormRequest
{
    public function authorize(): bool
    {
        $habit = $this->route('habit');
        return $habit && $habit->user_id === $this->user()->id;
    }

    public function rules(): array
    {
        $userId = $this->user()?->id;

        return [
            'title' => ['required', 'string', 'max:150'],
            'description' => ['nullable', 'string', 'max:500'],
            'category_id' => [
                'nullable',
                Rule::exists('categories', 'id')->where(
                    fn ($q) => $q->whereNull('user_id')->orWhere('user_id', $userId)
                ),
            ],
            'icon' => ['nullable', 'string', 'max:50'],
            'color' => ['nullable', 'string', 'max:20'],
            'time_of_day' => ['required', 'in:anytime,morning,afternoon,evening'],
            'sort_order' => ['nullable', 'integer'],
        ];
    }
}
