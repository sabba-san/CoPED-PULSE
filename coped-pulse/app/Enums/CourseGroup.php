<?php

namespace App\Enums;

enum CourseGroup: string
{
    case Professional = 'professional';
    case Primary = 'primary';
    case Secondary = 'secondary';
    case All = 'all';

    /**
     * @return list<string>
     */
    public static function values(): array
    {
        return array_column(self::cases(), 'value');
    }
}
