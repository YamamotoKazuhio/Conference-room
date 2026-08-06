<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;

class HomeController extends Controller
{
    public function index()
    {
        // ※ 未ログイン用のトップページ。Bladeの場合は view('welcome') など
        return inertia('Welcome');
    }
}