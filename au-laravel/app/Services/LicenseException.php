<?php

namespace App\Services;

use RuntimeException;

class LicenseException extends RuntimeException
{
    public function __construct(string $message, public readonly string $reason, public readonly int $httpStatus = 403)
    {
        parent::__construct($message);
    }
}
