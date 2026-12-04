import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { Provider } from 'react-redux';
import { khoLuuTruRedux } from './kho_redux/KhoLuuTruChinh_ReduxStore.js';
import { NhaCungCapGiaoDienSangToi } from './ngu_canh/GiaoDienSangToi_Context.jsx';
import { NhaCungCapXacThuc } from './ngu_canh/XacThuc_Context.jsx';
import { UngDungChinh } from './UngDungChinh_App.jsx';
import './GiaoDienChinh_Style.css';

const khoiChayUngDungReact = () => {
  const nutGoc = document.getElementById('root');
  if (!nutGoc) return;

  createRoot(nutGoc).render(
    <StrictMode>
      <Provider store={khoLuuTruRedux}>
        <NhaCungCapGiaoDienSangToi>
          <NhaCungCapXacThuc>
            <BrowserRouter>
              <UngDungChinh />
            </BrowserRouter>
          </NhaCungCapXacThuc>
        </NhaCungCapGiaoDienSangToi>
      </Provider>
    </StrictMode>
  );
};
/*
 * [GHI CHÚ HÀM]: khoiChayUngDungReact
 * - Chức năng: Điểm khởi động gắn ứng dụng React vào DOM gốc (#root), bao bọc đủ tầng Redux Toolkit Provider, 2 Context Providers (Dark/Light + Auth) và BrowserRouter.
 * - Kiến thức áp dụng: React 18 createRoot, StrictMode, Redux Provider, React Context Composition, React Router BrowserRouter.
 */

khoiChayUngDungReact();
