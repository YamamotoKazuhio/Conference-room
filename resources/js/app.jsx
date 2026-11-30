import '../css/app.css';
import './bootstrap';
import { createInertiaApp } from '@inertiajs/react';
import { createRoot } from 'react-dom/client';

// ★ ブラウザの「戻る」ボタンによるキャッシュからの画面復元（BFcache）を防ぐ
window.addEventListener('pageshow', (event) => {
    // event.persisted が true の場合、ブラウザのキャッシュから復元されたことを意味する
    if (event.persisted) {
        window.location.reload();
    }
});

createInertiaApp({
    resolve: name => {
        // Pages配下のすべての.jsxファイルを再帰的に検索する設定
        const pages = import.meta.glob('./Pages/**/*.jsx', { eager: true });
       
        // 前方のスラッシュやドットの差異を吸収してマッチング
        const match = pages[`./Pages/${name}.jsx`];
        
        if (!match) {
            throw new Error(`ページコンポーネントが見つかりません: ./Pages/${name}.jsx`);
        }
        
        return match;
    },
    setup({ el, App, props }) {
        createRoot(el).render(<App {...props} />);
    },
});