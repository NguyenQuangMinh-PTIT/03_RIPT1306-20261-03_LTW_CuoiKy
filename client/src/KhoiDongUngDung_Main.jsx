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

khoiChayUngDungReact();
