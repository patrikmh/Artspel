// Where everything that is written stands in the picture of signs.
export const signs={
  map:{},
  use(map){this.map=map},
  at(k){const q=this.map[k];return q&&{uv:q.slice(0,4),ratio:q[4]}},
  board(shop,seed){const l=this.map['shop'+shop];return l?this.at(l[seed%l.length]):null},
  advert(seed){const l=this.map.adverts;return l?this.at(l[seed%l.length]):null},
  word(k){return this.at(k)}
};
