/* ===== PIXEL EMOJI =====
   The game's emoji are drawn here as tiny pixel grids (12×12, one letter per pixel, "." is empty) and turned into crisp SVG
   images once at load. Any emoji below that shows up in the page is swapped for its pixel twin as it appears (an observer
   walks only the text that changed), so every label, toast, chip and card gets the same art without touching its code.
   The original emoji stays inside the swap (hidden), so textContent, copy and translation see exactly what they saw before.
   Not swapped: form fields, <option>, <title>, the developer's own announcement text, and anything under [data-nopx]. */
const PXI=(()=>{
 const P={k:"#0a0a12",w:"#ffffff",y:"#ffe14d",Y:"#e0a400",o:"#ff9a3c",O:"#d9601a",r:"#ff3b4e",R:"#a8162a",p:"#ff2e93",
  c:"#22e6ff",C:"#1a7cff",g:"#5fe36a",G:"#1f9c48",v:"#b38bff",V:"#6a3fd0",n:"#a8672e",N:"#5e3416",s:"#d6d9ea",S:"#8a8fa8",d:"#3a3f55",l:"#ffcf9a",b:"#3b7bff",B:"#1d3f9e",m:"#ff8fb8"};
 const G={
  x:["............","kkk......kkk","kwwk....kwwk",".kwwk..kwwk.","..kwwkkwwk..","...kwwwwk...","...kwwwwk...","..kwwkkwwk..",".kwwk..kwwk.","kwwk....kwwk","kkk......kkk","............"],
  tick:["............","..........kk",".........kgk","........kggk",".kk....kggk.","kggk..kggk..","kgggkkggk...",".kgggggk....","..kgggk.....","...kgk......","....k.......","............"],
  band:["........kkk.",".......kllk.","......kllllk",".....kllllk.","....kssssk..","...ksSsSk...","..ksSsSk....",".kssssk.....","kllllk......","kllllk......",".kllk.......","..kk........"],
  rope:["............","...kkkkkk...","..knnnnnnk..",".knnkkkknnk.",".knk....knk.",".knk..kkknk.",".knk.knnnnk.",".knnkknkkk..","..knnnnk....","...kkknk....",".....knk....",".....kk....."],
  spring:["....kkkk....","...kyyyyk...","...kywyyk...","....kkkk....","...kssssk...","....kSSk....","...kssssk...","....kSSk....","...kssssk...","..kkkkkkkk..","..kddddddk..","..kkkkkkkk.."],
  splash:["..kk........",".kck....kk..",".kcck..kck..","kccCk.kcck..","kcwCk.kccCk.",".kCk..kcwCk.","..k....kCk..","....kk..k...","...kcck.....","..kcwcCk....","..kcccCk....","...kkkk....."],
  swirl:["...kkkkk....","..kcccccck..",".kckkkkkcck.",".kck...kkck.","kck..kk..kck","kck.kcck.kck","kck.kck..kck","kck..k..kck.",".kck...kcck.",".kcckkkcck..","..kcccck....","...kkkk....."],
  hmm:["...kkkkkk...",".kkyyyyyykk.",".kykkyyyyyk.","kyyyyykkkyyk","kykkyyyyyyyk","kykkyyykkyyk","kyyyyyyyyyyk","kyyyyyyyyyyk","kyyykkkkkyyk",".kyyyyyyyyk.","..kkyyyykk..","....kkkk...."],
  blank:["...S.S.S....",".S.......S..","............","S...k..k...S","....k..k....","S..........S","............","S...kkkk...S","............",".S.......S..","...S.S.S....","............"],
  sqg:["............",".kkkkkkkkkk.",".kwwwwwwwwk.",".kggggggggk.",".kggggggggk.",".kggggggggk.",".kggggggggk.",".kggggggggk.",".kggggggggk.",".kggggggggk.",".kkkkkkkkkk.","............"],
  sqy:["............",".kkkkkkkkkk.",".kwwwwwwwwk.",".kyyyyyyyyk.",".kyyyyyyyyk.",".kyyyyyyyyk.",".kyyyyyyyyk.",".kyyyyyyyyk.",".kyyyyyyyyk.",".kyyyyyyyyk.",".kkkkkkkkkk.","............"],
  sqr:["............",".kkkkkkkkkk.",".kmmmmmmmmk.",".krrrrrrrrk.",".krrrrrrrrk.",".krrrrrrrrk.",".krrrrrrrrk.",".krrrrrrrrk.",".krrrrrrrrk.",".krrrrrrrrk.",".kkkkkkkkkk.","............"],
  sqk:["............",".kkkkkkkkkk.",".kSSSSSSSSk.",".kddddddddk.",".kddddddddk.",".kddddddddk.",".kddddddddk.",".kddddddddk.",".kddddddddk.",".kddddddddk.",".kkkkkkkkkk.","............"],
  dawn:["kkkkkkkkkkkk","kcccccccccck","kccccyycccck","kcccyyyyccck","kcccyyyyccck","kcckyyyykcck","kckGkyykGkck","kkGGGkkGGGkk","kGGgGGGGgGGk","kGgggGGgggGk","kggggggggggk","kkkkkkkkkkkk"],
  dance:["....kk......","...kllk..kk.","...kllk.klk.","....kk.kk...","..kkpppk....",".klkpppk....","kk.kpppk....","...kbbbk....","..kbk.kbk...",".kbk...kbk..","kkk.....kkk.","............"],
  shake:["............","............","............","kkk..kkkk...","kcckkllllk..","kcklllkllkkk","kcllllklllok","kclklllllook","kcklllklkook","kckkllllkkok","kkk.kkkk.kkk","............"],
  heart:["............","............",".kkkk..kkkk.","kwwrrkkrrrrk","kwrrrrrrrrrk","krrrrrrrrrrk","krrrrrrrrrRk",".krrrrrrrRk.","..krrrrrRk..","...krrrRk...","....krRk....",".....kk....."],
  heartk:["............","............",".kkkk..kkkk.","kSSddkkddddk","kSddddddddddk".slice(0,12),"kddddddddddk","kdddddddddkk",".kddddddddk.","..kddddddk..","...kddddk...","....kddk....",".....kk....."],
  heartb:["............","............",".kkkk..kkkk.","kwwrrkkrrrrk","kwrrrkrrrrrk","krrrrrkrrrrk","krrrrkrrrrRk",".krrrrkrrRk.","..krrkrrRk..","...krrkRk...","....krRk....",".....kk....."],
  fire:["......k.....",".....kok....","....kook.k..","...koooknok".replace("n","o")+".","..kooooookok","..koooyooook",".kooyyyyook.",".kooyyyyyook".slice(0,12),".kooywwyyok.","..kooywyook.","...kooooook.","....kkkkkk.."],
  trophy:["..kkkkkkkk..","kkkwyyyyYkkk","kykwyyyyYkyk","kykwyyyyYkyk",".kkwyyyyYkk.","..kwyyyyYk..","...kyyyYk...","....kyYk....","....kyYk....","...kkyYkk...","..kyyyyyYk..","..kkkkkkkk.."],
  bolt:["......kkkkk.",".....kyyyyk.","....kyyyyk..","...kyyyyk...","..kyyyyykkk.",".kkkkyyyyyk.","....kyyyyk..","...kyyyk....","..kyyk......","..kyk.......",".kk.........","............"],
  bulb:["...kkkkkk...","..kwwyyyyk..",".kwyyyyyyYk.",".kwyyyyyyYk.",".kyyyyyyyYk.","..kyyyyyYk..","...kyyyYk...","...kkkkkk...","...ksssSk...","...kkkkkk...","...ksssSk...","....kkkk...."],
  crown:["............","............",".k...kk...k.","kyk.kyyk.kyk","kyykyyyykyyk","kyyyyyyyyyyk","kyyyryycyyyk","kyyyyyyyyyyk","kYYYYYYYYYYk",".kkkkkkkkkk.","............","............"],
  laugh:["...kkkkkk...",".kkyyyyyykk.",".kyyyyyyyyk.","kykykyykykyk","kyyyyyyyyyyk","ccykkkkkkycc","ckkrrrrrrkkc","c.krrmmrrk.c","..kkrrrrkk..",".kkykkkkykk.","...kkkkkk...","............"],
  boom:["k....k....k.",".k..kyk..k..","..kkyyyk.k..","..kyyoyykk..","kkyyoroyyykk",".kyorrroyyk.",".kyyorroyk..","kkyyyooyyykk","..kkyyyykk..","..k.kyyk.k..",".k...kk...k.","k.........k."],
  cal:["............",".kk.kkkk.kk.","kskkrrrrkksk","krrrrrrrrrrk","kkkkkkkkkkkk","kwwwwwwwwwwk","kwSwSwSwSwwk","kwwwwwwwwwwk","kwSwSwSwrwwk","kwwwwwwwwwwk","kkkkkkkkkkkk","............"],
  star:[".....kk.....",".....kyk....","....kyyk....","kkkkkyyykkkk","kyyyyyyyyyyk",".kyyyywyyyk.","..kyyyyyyk..","..kyyyyyyk..",".kyyykkyyyk.",".kyykk.kkyk.","kkkk....kkk.","............"],
  sparkle:[".....k......","....kyk.....","....kyk...k.","...kywyk.kyk","kkkywwwykkyk".slice(0,12),"kyywwwwwyyk.","kkkywwwykkk.","...kywyk.k..","....kyk.kyk.","....kyk..k..",".....k......","............"],
  check:["............","kkkkkkkkkkkk","kggggggggwgk","kgggggggkwgk","kggggggkwkgk","kgkgggkwkggk","kkwkgkwkgggk","kgkwkwkggggk","kggkwkgggggk","kgggkggggGGk","kGGGGGGGGGGk","kkkkkkkkkkkk"],
  target:["...kkkkkk...","..krrrrrrk..",".krrwwwwrrk.","krrwrrrrwrrk","krwrrwwrrwrk","krwrwkkwrwrk","krwrwkkwrwrk","krwrrwwrrwrk","krrwrrrrwrrk",".krrwwwwrrk.","..krrrrrrk..","...kkkkkk..."],
  clover:["....kkkk....","...kggggk...",".kkkgGggkkk.","kggggkkggggk","kgGgggggggGk","kggggkkggggk",".kkkggggkkk.","...kgggGk...","....kkkk....","......knk...",".......knk..","........kk.."],
  dice:["............",".kkkkkkkkkk.",".kwwwwwwwSk.",".kwkwwwwwSk.",".kwwwwwwwSk.",".kwwwkwwwSk.",".kwwwwwwwSk.",".kwwwwwkwSk.",".kwwwwwwwSk.",".kSSSSSSSSk.",".kkkkkkkkkk.","............"],
  skull:["...kkkkkk...","..kwwwwwwk..",".kwwwwwwwSk.","kwwwwwwwwwSk","kwkkwwwkkwSk","kwkkwwwkkwSk","kwwwwkwwwwSk",".kwwwwwwwSk.","..kwkwkwSk..","..kwwwwwSk..","...kkkkkk...","............"],
  search:["..kkkkkk....",".kSSSSSSk...","kSwcccccSk..","kSwcccccSk..","kScccccCSk..","kScccccCSk..","kSccccCCSk..",".kSSSSSSkk..","..kkkkkkSSk.","........kSSk",".........kSk","..........k."],
  cycle:["....kkkk....","..kkccccko..",".kcck..kkok.",".kck....kook","kck....koook","kck.....kkk.",".kkk.....kck","kooo k....kck".replace(" ",""),"kook....kck.",".kokk..kcck.","..okccccckk.","....kkkk...."],
  lock:["...kkkkk....","..kSkkkSk...","..kSk.kSk...","..kSk.kSk...",".kkkkkkkkk..",".kyyyyyyYk..",".kyyykyyYk..",".kyyykyyYk..",".kyyyyyyYk..",".kYYYYYYYk..",".kkkkkkkkk..","............"],
  timer:["....kkkk....",".....kk..k..","...kkkkkkkk.","..kwwwwwwSk.",".kwwwwkwwwSk",".kwwwwkwwwSk",".kwwwwkkkwSk",".kwwwwwwwwSk",".kwwwwwwwwSk","..kwwwwwwSk.","...kkkkkkk..","............"],
  zip:["...kkkkkk...",".kkyyyyyykk.",".kyyyyyyyyk.","kyykkyykkyyk","kyyyyyyyyyyk","kyyyyyyyyyyk","kkSkSkSkSkkk","kyyyyyyyyyyk",".kyyyyyyyyk.",".kkyyyyyykk.","...kkkkkk...","............"],
  mask:[".....kkkkkk.","....kvvvvvvk","kkkkkkvkvkvk","kwwwwwkvvvvk","kwkwwkwkkvvk","kwwwwwwkvvk.","kwkwwkwkkk..","kwwkkwwk....",".kwwwwk.....","..kkkk......","............","............"],
  hourglass:["kkkkkkkkkkkk",".knnnnnnnnk.",".kwyyyyyywk.","..kwyyyywk..","...kwyywk...","....kwwk....","....kwyk....","...kwwywk...","..kwwyyyyk..",".kwyyyyyyyk.",".knnnnnnnnk.","kkkkkkkkkkkk"],
  save:["kkkkkkkkkkk.","kCksssssskCk","kCksssssskCk","kCkssssSskCk","kCkkkkkkkkCk","kCCCCCCCCCCk","kCkkkkkkkkCk","kCkwwwwwwkCk","kCkwSSSSwkCk","kCkwwwwwwkCk","kkkkkkkkkkkk","............"],
  tv:["...k....k...","....k..k....",".....kk.....","kkkkkkkkkkkk","kddddddddkSk","kdccccccdkrk","kdcwcccccksk","kdccccccdksk","kddddddddkSk","kkkkkkkkkkkk","..kk....kk..","............"],
  art:["...kkkkk....",".kkyyyyykk..","kyyryyycyyk.","kyyyyyyyyyk.","kygyyyykkyyk","kyyyyyk..kyk","kyvyyyk..kyk","kyyyyyykkyk.",".kyyyyyyyyk.","..kkkkkkkk..","............","............"],
  scream:["...kkkkkk...",".kkccccccck.".slice(0,12),".kccccccccck".slice(0,12),"kcwkcccckwck","kcwkcccckwck","kccccccccccc".replace(/c$/,"k"),"kcccckkcccck","kccckddkccck","kccckddkccck",".kcccckkcck.","..kkcccckk..","....kkkk...."],
  clap:["...k.k.k....","..klklklk...","..klklklk...","..klklklk.k.","..klklklkklk",".kllllllkllk",".klllllllllk",".kllllllllk.","..klllllllk.","..kllllllk..","...kkkkkk...","............"],
  face:["...kkkkkk...",".kkyyyyyykk.",".kyyyyyyyyk.","kyykkyykkyyk","kyyyyyyyyyyk","kyyyyyyyyyyk","kyykyyyykyyk","kyyykkkkyyyk",".kyyyyyyyyk.",".kkyyyyyykk.","...kkkkkk...","............"],
  party:["....k...k...","...kyk.kck..","..k.k...k.p.",".......kk...","......kkpk..",".....kyykk..","....kyypk...","...kyyykk.c.","..kyyrkk....",".kypykk..k..","kyykk...kyk.","kkk......k.."],
  tornado:["kkkkkkkkkkkk","ksssssssssSk",".kkkkkkkkkk.","..kssssssSk.","..kkkkkkkk..","...ksssssSk.","...kkkkkkk..","....kssSk...","....kkkkk...",".....kSk....","......kk....",".......k...."],
  gift:["..kk...kk...",".krrk.krrk..","..krrkrrk...","kkkkkkkkkkk.","kRRRRrRRRRk.","kkkkkkkkkkk.",".kccckrkcck.",".kccckrkcck.",".kccckrkcck.",".kCCCkrkCCk.",".kkkkkkkkkk.","............"],
  mega:["............","........kk..",".......kyk.k","......kyyk.k","kkkkkkyyyk..","kSSSkyyyyk.k","kSSSkyyyyk.k","kkkkkkyyyk..","...kSkkyyk.k","...kSk.kyk.k","...kkk..kk..","............"],
  medal:["kbbk...kbbk.",".kbbk.kbbk..","..kbbkbbk...","...kbbbk....","..kkkkkkk...",".kyyyyyyYk..","kyywyyyyyYk.","kyyyykyyyYk.","kyyyyyyyyYk.",".kyyyyyyYk..","..kkkkkkk...","............"],
  bag:["....kkkk....","...k....k...","..kkkkkkkk..",".knnnnnnnnk.","knnnnnnnnnnk","knNNNNNNNNnk","knnnnyynnnnk","knnnnyynnnnk","knnnnnnnnnnk","knNnnnnnnNnk",".kkkkkkkkkk.","............"],
  clapper:["kkkkkkkkkkkk","kwkkwkkwkkwk","kkkkkkkkkkkk","kdddddddddddk".slice(0,12),"kkkkkkkkkkkk","kddddddddddk","kdddsssSdddk","kddddddddddk","kdddsssSdddk","kddddddddddk","kkkkkkkkkkkk","............"],
  ballot:["....kkkkk...","....kwwwk...","....kwwwk...","..kkkwwwkkk.","..kSkkkkkSk.","kkkkkkkkkkkk","kssssssssssk","kssskkkkssSk","ksssssssssSk","ksssssssssSk","kSSSSSSSSSSk","kkkkkkkkkkkk"],
  signal:["............",".........kk.",".........kgk","......kk.kgk","......kgkkgk","...kk.kgkkgk","...kgkkgkkgk","kk.kgkkgkkgk","kgkkgkkgkkgk","kgkkgkkgkkgk","kkkkkkkkkkkk","............"],
  sat:[".....kk.....","....kyyk....",".....kk.....","kkkkkkkkkkkk","kbBbksSskbBk","kbBbkSSSkbBk","kbBbksSskbBk","kbBbkSSSkbBk","kkkkkkkkkkkk","....kkkk....","............","............"],
  gem:["............","..kkkkkkkk..",".kcwccccCCk.","kccwcccCCCCk","kkkkkkkkkkkk",".kcwccccCCk.","..kcwccCCk..","...kcwcCk...","....kcCk....",".....kk.....","............","............"],
  game:["............","............",".kkkkkkkkkk.","kddddddddddk","kdkdddddrddk","kkkkdddcdgdk","kdkdddddbddk","kddddkkddddk","kdddk..kdddk",".kkk....kkk.","............","............"],
  book:["............","kkkkk..kkkkk","kwwwwkkwwwwk","kwSSwkkwSSwk","kwwwwkkwwwwk","kwSSwkkwSSwk","kwwwwkkwwwwk","kwSSwkkwSSwk","kwwwwkkwwwwk","kkkkkbbkkkkk","..kbbbbbbk..","...kkkkkk..."],
  brain:["...kkkkkk...","..kmmmkmmmk.",".kmmkmmmkmmk","kmmmmkmmmmmk","kmkmmmkmmkmk","kmmkmmmmkmmk","kmmmmkmmmmmk",".kmmkmmmkmk.","..kkkkkkkk..","....kmmk....","....kkkk....","............"],
  puzzle:["....kkk.....","...kgggk....","kkkkgggkkkk.","kgggggggggk.","kggwgggggGkk","kgggggggggGk","kgggggggggGk","kggggggggGkk","kgggggggGGk.","kkkkgGGkkkk.","...kgGGk....","....kkk....."],
  share:[".....kk.....","....kyyk....","...kyyyyk...","..kkkyykkk..","....kyyk....","....kyyk....","kkk.kkkk.kkk","kSk......kSk","kSkkkkkkkkSk","kSSSSSSSSSSk","kkkkkkkkkkkk","............"],
  hundred:["............","............","rr.rrrr.rrrr",".r.r..r.r..r",".r.r..r.r..r",".r.r..r.r..r",".r.rrrr.rrrr","............","rrrrrrrrrrr.",".rrrrrrrrrrr","............","............"],
  pin:["...kkkkk....","..krrrrrk...",".krwrrrrRk..",".krrrrrrRk..",".krrrrrrRk..","..krrrrRk...","...kkkkk....","....kSk.....","....kSk.....","....kSk.....","....kSk.....",".....k......"],
  shuffle:["............","........kk..","kkk....kcck.","kcck..kcccck","kkkck.kkkck.","...kckck.k..","....kkck....","...kckkck.k.","kkkck..kkck.","kcck....kcck","kkk......kk.","............"],
  wrench:["........kkk.",".......kSSk.","......kSSk.k","......kSSkkk",".....kSSSSSk","....kSSSSSk.","...kSSSkkk..","..kSSSk.....",".kSSSk......","kSSSk.......","kSk.........","kk.........."],
  monkey:["...kkkkkk...","..knnnnnnk..",".knnnnnnnnk.","knkkkkkkkknk","kklllkklllkk","kklllkklllkk",".kkkkkkkkkk.",".knllllllnk.",".knllkkllnk.","..knllllnk..","...kkkkkk...","............"],
  facepalm:["...kkkkkk...",".kkyyyyyykk.",".kyyyyyyyyk.","kyykkkkyyyyk","kykllllkkyyk","kkllllllkyyk","kllllllllkyk","kkllllllkyyk","kyklllkkyyyk",".kykkkyyyyk.","..kkyyyykk..","....kkkk...."],
  pen:["..........kk",".........kyk","........kyk.",".......kyk..","......kyk...",".....kyk....","....kyk.....","...kok......","..kok.......","..kk........",".kk.........","kkkkk......."],
  bow:["......kkk...","....kkn..k..","...kn....k..","..kn..k..k..",".kn..kSk.k..",".kn.kSSSkkkk","kkkkkkSkkkkk",".kn..kSk.k..","..kn..k..k..","...kn....k..","....kkn..k..","......kkk..."],
  boomer:["kkkk........","knnnkk......","kknnnnk.....","..kknnnk....","....knnnk...",".....knnk...",".....knnk...","....knnnk...","..kknnnk....","kknnnnk.....","knnnkk......","kkkk........"],
  ladder:["............","kk......kk..","kk......kk..","kkkkkkkkkk..","kk......kk..","kk......kk..","kkkkkkkkkk..","kk......kk..","kk......kk..","kkkkkkkkkk..","kk......kk..","............"],
  sofa:["............","............","..kkkkkkkk..",".kvvvvvvvvk.",".kvVvvvvVvk.","kkkvvvvvvkkk","kvkkkkkkkkvk","kvvvvvvvvvvk","kVVVVVVVVVVk","kkkkkkkkkkkk",".k........k.","............"],
  road:[".....kk.....","....kddk....","....kwwk....","...kddddk...","...kdwwdk...","..kddddddk..","..kddwwddk..",".kddddddddk.",".kdddwwdddk.","kddddddddddk","kddddwwddddk","kddddddddddk"],
  case:["............","............","....kkkk....","...kk..kk...","kkkkkkkkkkkk","knnnnnnnnnnk","knnnnyynnnnk","kNNNNyyNNNNk","knnnnnnnnnnk","knnnnnnnnnnk","kkkkkkkkkkkk","............"],
  shop:["............","....kkkk....","...k....k...","...k....k...",".kkkkkkkkkk.",".kppppppppk.",".kppwppppPk.",".kppppppppk.",".kppppppppk.",".kpppppppPk.",".kkkkkkkkkk.","............"],
  tent:["............","............",".....kk.....","....kOok....","...kOOook...","..kOOOoook..","..kOOkkook..",".kOOkddkook.",".kOkddddkok.","kOOkddddkook","kkkkkkkkkkkk","............"],
  pan:["............","..kkkkkk....",".kddddddk...","kddwwwwddk..","kdwwyywwdk..","kdwyyyywdkkk","kdwwyywwdkkk","kddwwwwddk..",".kddddddk...","..kkkkkk....","............","............"],
  chick:["...kkkkk....","..kyyyyyk...",".kyykyyyyk..",".kyyyyyyyook",".kyyyyyyykk.","kwkwkwkwkwk.","kwwwwwwwwwk.","kwwwwwwwwSk.",".kwwwwwwSk..","..kkkkkkk...","............","............"],
  ext:["...kkkk.....","..kSSSSkkk..","...kkkk..kk.","..krrrrk..k.",".krwrrrrk.k.",".krwrrrrkk..",".krwrrrrk...",".krrwwrrk...",".krrwwrrk...",".krrrrrRk...",".kRRRRRRk...","..kkkkkk...."],
  hero:["...kkkkkk...",".kkllllllkk.",".kllllllllk.","kkkkkkkkkkkk","kbwkbbbbkwbk","kbbbbbbbbbbk","kllllllllllk","klllkkkklllk",".kllllllllk.","rkkllllllkkr","rrrkkkkkkrrr",".rrrrrrrrrr."],
  volcano:["....r..r....",".....rr.....","....kork....","...knrrnk...","...knnnnk...","..knnnnnnk..","..knNnnnnk..",".knnnnNnnnk.",".knNnnnnnnk.","knnnnnNnnnnk","kkkkkkkkkkkk","............"],
  flag:["kk..........","kSkkkkkkkk..","kSkddddddk..","kSkdddwdddk.","kSkddddddk..","kSkkkkkkkk..","kSk.........","kSk.........","kSk.........","kSk.........","kkk.........","............"],
  bricks:["............","kkkkkkkkkkkk","korrrkorrrrk","kkkkkkkkkkkk","krrkorrrrkok","kkkkkkkkkkkk","korrrkorrrrk","kkkkkkkkkkkk","krrkorrrrkok","kkkkkkkkkkkk","............","............"],
  turtle:["............","............","...kkkkk....","..kgGgGgk...",".kGgGgGgGk..",".kgGgGgGgkkk","kkkkkkkkkggk",".kgk...kgkk.",".kk.....kk..","............","............","............"],
  hat:["............","...kkkkkk...","...kddddk...","...kddddk...","...kddddk...","...krrrrk...","...kddddk...","kkkkkkkkkkkk","kddddddddddk","kkkkkkkkkkkk","............","............"],
  shirt:["............","..kkk..kkk..",".kccckkccck.","kcccccccccck","kkkcccccckkk","..kcccccck..","..kcccccck..","..kcwcccck..","..kcccccck..","..kkkkkkkk..","............","............"],
  frame:["kkkkkkkkkkkk","kssssssssssk","kskkkkkkkksk","ksk......ksk","ksk......ksk","ksk......ksk","ksk......ksk","ksk......ksk","ksk......ksk","kskkkkkkkksk","kssssssssssk","kkkkkkkkkkkk"],
  tag:["............","............","...kkkkkkkkk","..kyyyyyyyyk",".kyyyyyyyyyk","kyykyyyyyyyk",".kyyyyyyyyyk","..kyyyyyyyyk","...kkkkkkkkk","............","............","............"],
  joker:["..kkkkkkkk..",".kwwwwwwwwk.",".kwpwwwwwwk.",".kwwwwwwwwk.",".kwwwyywwwk.",".kwwyyyywwk.",".kwyyyyyywk.",".kwwyyyywwk.",".kwwywwywwk.",".kwwwwwwpwk.",".kSSSSSSSSk.","..kkkkkkkk.."]
 };
 /* which emoji becomes which grid (U+FE0F variation selectors are matched too) */
 const E={"✖":"x","✕":"x","❌":"x","✗":"x","✘":"x","✓":"tick","✔":"tick","🩹":"band","🪢":"rope","🦘":"spring","💦":"splash","🌀":"swirl","🤨":"hmm","🫥":"blank","🟩":"sqg","🟨":"sqy","🟥":"sqr","⬛":"sqk","🌄":"dawn","🕺":"dance","🤝":"shake",
  "❤":"heart","🖤":"heartk","💔":"heartb","🔥":"fire","🏆":"trophy","⚡":"bolt","💡":"bulb","👑":"crown","😂":"laugh","💥":"boom",
  "🗓":"cal","📅":"cal","⭐":"star","🌟":"sparkle","✨":"sparkle","✅":"check","🎯":"target","🍀":"clover","🎲":"dice","💀":"skull","🔎":"search","🔍":"search",
  "🔄":"cycle","🔒":"lock","⏱":"timer","🤐":"zip","🎭":"mask","⏳":"hourglass","💾":"save","📺":"tv","🎨":"art","😱":"scream","👏":"clap",
  "🎉":"party","🌪":"tornado","🎁":"gift","📢":"mega","🏅":"medal","🎖":"medal","🎒":"bag","🎬":"clapper","🗳":"ballot","📶":"signal","🛰":"sat",
  "💎":"gem","🎮":"game","📖":"book","🧠":"brain","🧩":"puzzle","📤":"share","💯":"hundred","📍":"pin","🔀":"shuffle","🔧":"wrench","🙈":"monkey",
  "🤦":"facepalm","✍":"pen","🏹":"bow","🪃":"boomer","🙂":"face","😀":"face",
  "🛋":"sofa","🛣":"road","💼":"case","🛍":"shop","⛺":"tent","🍳":"pan","🐣":"chick","🧯":"ext","🦸":"hero","🌋":"volcano","🏴":"flag","🧱":"bricks","🐢":"turtle","🎩":"hat","👕":"shirt","🔲":"frame","🏷":"tag","🃏":"joker"};
 const esc=s=>s.replace(/[#%<>"]/g,c=>"%"+c.charCodeAt(0).toString(16).toUpperCase());
 function svg(rows){const h=rows.length,w=Math.max(...rows.map(r=>r.length));let r="";
  let x0=w,x1=-1,y0=h,y1=-1;
  for(let y=0;y<h;y++){const row=rows[y];let x=0;while(x<row.length){const c=row[x];if(c==="."||!P[c]){x++;continue}let e=x;while(e<row.length&&row[e]===c)e++;r+='<rect x="'+x+'" y="'+y+'" width="'+(e-x)+'" height="1" fill="'+P[c]+'"/>';x0=Math.min(x0,x);x1=Math.max(x1,e-1);y0=Math.min(y0,y);y1=Math.max(y1,y);x=e}}
  // centre the drawing in its square (whole pixels, so edges stay crisp)
  const ox=x1<0?0:Math.floor((x0+x1+1-w)/2),oy=y1<0?0:Math.floor((y0+y1+1-h)/2);
  return'<svg xmlns="http://www.w3.org/2000/svg" viewBox="'+ox+" "+oy+" "+w+" "+h+'" shape-rendering="crispEdges">'+r+"</svg>"}
 /* each icon is drawn the first time it is needed (its CSS rule is added then), so loading the page costs almost nothing */
 const URL_={},done=new Set(),url=k=>URL_[k]||(G[k]?URL_[k]="data:image/svg+xml,"+esc(svg(G[k])):"");
 const st=document.createElement("style");st.id="pxi-css";
 st.textContent=".pxi{display:inline-block;width:1.2em;height:1.2em;vertical-align:-.22em;margin-inline:.06em .22em;background:no-repeat center/contain;image-rendering:pixelated;overflow:hidden;white-space:nowrap;text-indent:200%;color:transparent;font-size:inherit;line-height:1;flex:none;user-select:none}.pxi::selection{background:transparent}";
 document.head.appendChild(st);
 function need(k){if(done.has(k)||!G[k])return;done.add(k);const r=".pxi-"+k+"{background-image:url(\""+url(k)+"\")}";try{st.sheet.insertRule(r,st.sheet.cssRules.length)}catch(e){st.appendChild(document.createTextNode(r))}}
 const keys=Object.keys(E).sort((a,b)=>b.length-a.length).map(k=>k.replace(/[.*+?^${}()|[\]\\]/g,"\\$&"));
 const RX=new RegExp("("+keys.join("|")+")\uFE0F?","gu"),TEST=new RegExp(keys.join("|"),"u");
 const SKIP=/^(SCRIPT|STYLE|TEXTAREA|OPTION|SELECT|TITLE|INPUT|CANVAS|svg|NOSCRIPT)$/;
 const html=(k,cls)=>G[k]?(need(k),'<span class="pxi pxi-'+k+(cls?" "+cls:"")+'" aria-hidden="true"></span>'):"";
 /* icons written straight into the markup (class="pxi pxi-NAME") */
 const one=e=>{const m=/\bpxi-([a-z0-9]+)/.exec(e.className);if(m)need(m[1])},pre=root=>{if(root&&root.querySelectorAll)root.querySelectorAll('.pxi[class*="pxi-"]').forEach(one)};
 function swapText(n){const v=n.nodeValue;if(!v||!TEST.test(v))return;const p=n.parentNode;if(!p||p.nodeType!==1||SKIP.test(p.tagName)||p.classList.contains("pxi")||p.closest("[data-nopx],.pxi"))return;
  RX.lastIndex=0;const f=document.createDocumentFragment();let last=0,m;
  while((m=RX.exec(v))){if(m.index>last)f.appendChild(document.createTextNode(v.slice(last,m.index)));const s=document.createElement("span"),k=E[m[1]];need(k);s.className="pxi pxi-"+k;s.setAttribute("aria-hidden","true");s.textContent=m[0];f.appendChild(s);last=m.index+m[0].length}
  if(!last)return;if(last<v.length)f.appendChild(document.createTextNode(v.slice(last)));p.replaceChild(f,n)}
 function scan(root){if(!root)return;if(root.nodeType===3){swapText(root);return}if(root.nodeType!==1)return;if(root.classList.contains("pxi")){one(root);return}pre(root);if(SKIP.test(root.tagName)||root.closest&&root.closest("[data-nopx],.pxi"))return;
  const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);const L=[];let c;while((c=w.nextNode()))if(TEST.test(c.nodeValue))L.push(c);L.forEach(swapText)}
 let off=false;
 function start(){scan(document.body);new MutationObserver(R=>{if(off)return;for(const m of R){if(m.type==="characterData")swapText(m.target);else for(const a of m.addedNodes)scan(a)}}).observe(document.body,{childList:true,subtree:true,characterData:true})}
 if(document.body)start();else document.addEventListener("DOMContentLoaded",start);
 return{html,need,url,has:k=>!!G[k],of:e=>E[String(e).replace(/\uFE0F/g,"")]||"",scan,grids:G,emoji:E,set off(v){off=!!v}}})();
