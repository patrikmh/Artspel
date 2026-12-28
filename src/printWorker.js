import {impression} from './toile.js';
self.onmessage=({data})=>{
  impression(data.frame,data.hour);
  self.postMessage(data,[data.frame.data.buffer]);
};
