/* Motor de narración de Chispas. */
(() => {
  "use strict";
  const root = new URL("voice/", document.currentScript.src);
  const normalize = text => String(text??"").normalize("NFC").toLowerCase()
    .replace(/[’]/g,"'").replace(/_+/g," blank ").replace(/\s+/g," ").trim();
  const language = lang => /^en/i.test(lang??"") ? "en" : "es";
  /* Un MP3 por frase. herramientas/voces/generar.mjs reescribe la lista y la versión. */
  const version=/*version*/"myaujlu4";
  const clips=new Set(/*clips*/"101xjy79ls5 102lvg7m7qo 104sm1c4zu8 107fx4iuf6q 1081qmo38hr 108ff6kog6a 10c12of7xah 10fdt3skg4w 10gyabkaclm 10hsyji6jzs 10ht60k0p4d 10n7ugoxig2 10nolnh36u1 10ohzfs3yvn 10rh7dttkh9 10rpzqsv7t8 10u5l42mt7h 10und1e3mm4 10xbidaxgss 110t6sk8u3 1119qh4ftdv 113rhuu487 115u050orem 1179j0453g9 11a8lhgklt0 11awqxa14q5 11b79ndiuon 11f5ndmjl9x 11gtstx6xz 11itlevgj6n 11nkioe1rql 11p91lgcagk 11pvv0nvj3w 11rvz23c378 11tw4df5c7i 11u8ihujn79 11vtuatfkf8 122xwsu970m 124pff2sj3a 1261ob2lplg 12aa4p7cbcj 12fxj8ze3rk 12jmh7hri6t 12jszsbgz3o 12k8e2rcwea 12kwe0me4yu 12vogatnaqq 12x2jl1t55e 12y5b0ya053 130xgnkkx2p 132n29v60ya 1350z6gjzfx 135o4jyd1rd 136537t1gdk 136utq1tc0b 138yluesf7o 13j3u2no731 13mjxd7ies 13qt3dtvt9t 13s9p05rsfq 13sskhc5m0g 13un1d3lp5n 13vb7zd4ldz 1415pq6ourn 147nq7nn2fc 147tag254aw 14ee86c5bsr 14ehtrqimok 14idm5tiogx 14knadug7lv 14lldug3htx 14mfnn22mcu 14oadvwu2n2 14pcqcj1u6a 14smd0o61hm 14uuff979zr 14xbm5zb9w2 14zass9eajd 1500u1uws5x 152kygjxly7 153a3wgqqw8 15654s74h1i 157b49x2u8e 157i14y6syy 15a5fl07j3d 15dpherpdnk 15kluywg43y 15mg8b0tj2z 15odi9e2pe5 15oh4gsfpqg 15roasggjbt 15rtscdixs0 15ujfyllbwa 15wevvqjp5j 164rwg7bs7s 166cwm4ljfe 168tu4ep211 16aby88hdu7 16aiq27evc0 16eivndn8zh 16hpbv97mst 16icvtyn8r6 16mkrs4zhph 16pkkb1uivu 16qjrk40tei 16zxox6k1dv 1769rpxc33m 176selw3rjt 176wv33m5uv 1779g9yl3k1 177vnn430bx 17easm3a1ea 17efc08uzaa 17ekc8h1ffk 17k4mr2r3q4 17kiu9tleme 17o65l6ur53 17oyjhz6acc 17qoorruzkm 17w8z7u60ip 180wy1eszpr 184tt6qj8uy 184uulbpf47 184wmiv9y5n 184zx64cg96 186ycbojbqk 188ymwv3oet 18eed9qfkll 18exn8f9vur 18f1fea2ebj 18ftg3locv1 18fx3jto7nm 18geiiu7pah 18gsped6qan 18h4a9nrdw4 18hg7m1hgmc 18hlskoosvx 18k2ngs3dr6 18km3mgguts 18um84yopwx 191mfhlsyiw 198q9pug2m5 199gmhilwl9 199qoim4mtr 19byalm6x6l 19cgqm86d2j 19f5ui15srr 19g07y3vrib 19gegr35r2r 19qo4a2iult 19rng79eccr 19xbs08us75 1a06p6o3gdo 1a07vi22afp 1a1g19ocwl6 1a6ims4n6yp 1a6ksgmsiw4 1a6muju9th0 1a9g2mdezrt 1aep9z18s72 1afjixcj3ey 1aigq5iiorl 1amc9p7dadg 1ap4khaz95s 1aqzhe7sqd 1aqzidf0qql 1ar2h8oo32q 1asyxulzpdb 1atw6lks7jc 1awvvjkayuy 1azfmqdgjib 1b0lufd4psy 1b2c83fm3h2 1b43tvp1vsc 1b9zvyv2ud0 1bdrjxj5l9t 1bg99ii9n71 1bgio707dj0 1bixqwu7s5c 1bj3gpgryk0 1bj4seyexxg 1blgyjk4ypl 1brt5tj3h0b 1bxieu2i2fu 1bysffzomdb 1bz09b95th4 1c39ep3jjbe 1c5ic36p8o1 1c5ousrgy8x 1c79aicmkti 1c87sf3vsi7 1c8ty11clzu 1cccusm8ij8 1cfl96obo0d 1cj86reabqj 1ckh985hsbe 1cm8drsub3s 1con4zgnsfl 1cy80273nld 1d1wi3vm6wd 1d3d7kcu95n 1d3k7gjg9tf 1d4ldadudxr 1d79z9v55hd 1d7uc5dvol6 1d8407n1ybh 1d9gn2a5ro2 1dc94ot2ina 1dcszmkah5v 1ddb5aafiy6 1de9tfxz8wd 1df69l9vje4 1dfjr9gonl 1dfobt2s45r 1dgl3amc68r 1dhnfhl1ff5 1dimhiydj1g 1dq3azy7xv7 1dq9an9l5w1 1dr5kf87rbu 1duip9go5i8 1duitnisb9r 1dxaqco4d2w 1dyadxlozb7 1e16y2az6tg 1e2sp2c6ial 1e3qgirdast 1ebz7po38b3 1ec1lepctw8 1eci7o9jx5z 1ed6vu0m87y 1efc0esn9w8 1egi7qnubi2 1egvruvekwt 1ekk4al8s8h 1elylxdvtz0 1elyu74bez3 1evf79ulob0 1evuylgztjs 1ew1988213c 1exsj4w8eg2 1f0jlziy6xo 1f18jba2e7f 1f216e1nu3h 1f24huc0jei 1fb981yvvu1 1fcxm9jpcrz 1fhnhlop2zn 1fi19i5kad1 1fk3qfnljbb 1fkdkpuov6c 1fnmcwuvxis 1fo5rhdvmmz 1fsvp33cty 1fvse2njxfd 1g2ekfdzbjr 1g5q2cbl3tu 1gaggewfp4e 1gcymq8stno 1gg035nb882 1gh9esj1lv6 1gjipt7d2tl 1gk26swlpir 1gmjxc5r6zi 1gr8a7h8hmc 1gtlubgqgc0 1gwdk5wslne 1gxf6agqi5w 1h11oku84j7 1h1l9b6je7j 1h30l1yz3f1 1h7zrsje79o 1hctu808p3s 1hfugqap1xe 1hicivdo39x 1hlea4ax75e 1hnihy4k6in 1hpkydjkot9 1hs5m7g6x92 1hsr5l21qmj 1httc7duqpw 1i3qmwk6yx0 1i5z0sg10cp 1i9fm1ydkh2 1ibl30btd1m 1ibqkpkg53z 1ii5gr7nw0w 1iprjkm6j6g 1isj6scgym3 1iust490paz 1iw6nfwr824 1iy8nf4u17j 1j28orrmlxv 1j3amb6x9r 1j8ii4wrx0j 1j8susje14y 1j9f5iuwcgw 1jddcgd3imo 1jffkfprexh 1jgr2a5hfrl 1jgvqio3wgg 1jhnvgbevdj 1jkm1jfcue4 1jt61bar883 1jwishp2ude 1jxe6ut3kho 1jznoikcgje 1k70ugv6xsb 1kct4y96a70 1kg1rqzj9io 1khvykfe6oq 1kjml9wqevn 1kkzjr78w6h 1kmcvtu8s41 1knwylcyg1n 1kr2f4b3427 1kvipe9248d 1l0yer2oxcu 1l4li5f0nbh 1l5czp9xy5g 1l7fhojhfqc 1l8pz2p42mt 1l9nwq05zf7 1l9qq0wp0yc 1lbcj49c1dw 1lcr5ywniuh 1lemi5zphiz 1lfce7g1n7d 1lgflxt05vl 1lmww2hhxiz 1lqvjuiihdl 1lu67pgypgo 1lvcgu210eh 1lvjnsm5dnu 1lwsr6xmzsg 1lyos1t62wf 1lzwcrltbpa 1m28irz3luc 1m2uv26w03y 1m94ru6pi0e 1mch9t9jelj 1mfo6264875 1mn3i6hpejv 1n0ghkoomjd 1n15ticoq26 1n369g8tvct 1n466zn2m27 1n4qevxoz3s 1n5rx94w1xt 1n61cthpq2p 1n7tzyswiav 1nat75d5i15 1nc2ft34iko 1nc598m4p2w 1ng7462ddtu 1njj9nhye2g 1nlawqmvwok 1nonuz8lr5l 1nozjldcmhw 1nwr09e1txg 1nx6fass2jr 1nyn4rsxylc 1o4u0izh0xn 1o6mrb92jqg 1o78wvu59d2 1o7i9ntapa7 1oauu10wvxo 1oelqw8por3 1ogogtjuaeh 1oiinw7y5ax 1oio588s6rv 1ojbz5ftivx 1ojh65tfq2t 1ojmku25nzd 1omm97nlnqf 1omukd0u8ui 1orirsessk 1os0sd79yxa 1osi4ul3chp 1ou6at24akc 1oy4sh3o7pv 1p15fl83t83 1p1ghmh5x5x 1p1h3pycg27 1p78v36akph 1p7rg8v59tb 1p7za1lxpfj 1p9nmt2bldy 1pdxbm5v02 1pepgdv2qsu 1pes1jzfhr3 1plj256duzp 1pmjs1ynx2l 1put3dkpizk 1q13ohdonnw 1q6hs66vcj1 1qdad9byuzs 1qdr260tja7 1qdrxm2slxe 1qf7qb7nkui 1qfol9t6zl0 1qk5luzm0l 1qk6dfpo11y 1qlexoyrrzr 1qmbdea4yuu 1qmf8urghz1 1qobvkgzje6 1qqi8rhldg4 1qqvs7u1nex 1qsqx0ttds8 1quzovkis0a 1quzt6xtdhm 1qxg8i6cs3s 1r1982azsjp 1r3b1hjmu0g 1r3k82raiu6 1raednu4b7a 1rf8ewstry 1rgt4gp5hab 1rkvfjvj9ro 1rnk1hyrgp0 1rob93ja4yj 1roj1ytnwdn 1rtxdeoxbsn 1rv712kcavt 1rvp4w6ch61 1rxxjvjh8uo 1ryvbmts5zb 1rzdv1hie2h 1s1a3i0ymki 1s9lleffal5 1saxs0cm241 1sc49grednk 1sf6weqxhi8 1sjp7pdru80 1skp3seyep 1sktkmwgs5q 1sne9ho3ivk 1so72we7n8h 1soi5frimyw 1ssl2tmj245 1sukb65ed8o 1t1l3xmoqrw 1t1lixoy4o2 1t1m425sn2h 1t20gf05zr5 1t3i48shyhs 1t7n2sz60c5 1talom0vwok 1tbk5nvs5wq 1tbsn2jejkz 1tccjpn1cvm 1tco9qh3f6z 1tdgacoly5c 1tfhlk4astz 1thmc204lq3 1tkgv7p3f1v 1to8skg0iyn 1trk9h8yqdk 1tsfj0j7x3o 1tv1ygfq1ig 1u1zoelyt1s 1u421ey5hon 1udi54fmu16 1ueldasox95 1uet70olzmd 1ui14swnalb 1uoeda6qh6e 1uoq8wry30 1usebwc01bn 1uz4iqsa4f3 1v58yevmsqo 1v5l8yg7v78 1v74r7r5z64 1v7goa1mgx7 1val5g4atoz 1vb6r6v6ikd 1vb7tw2aocs 1vhw5aqn9td 1vi2qwi7219 1vjc7945r3w 1vmc4zoauib 1vnq8uci51r 1vqb7oerg89 1vsg1p17pfu 1vvyym0hpbt 1vway39dnz7 1vx1h6birk9 1w1mmq34c8c 1w27b2mcuh6 1w66ubuxege 1w7et6r8ejo 1w7ufimpewc 1w996qwr69c 1wf4mvd3bn7 1wgkzbj275j 1wibykbaqcc 1wipe16eyq5 1wm2upln2n8 1wn7pe90rr3 1wqrar45qba 1wrvhtxxnhx 1wszpxddlf1 1wtx7z7jkii 1wtx90tdn3j 1wuvvysy4fa 1wz034chlhr 1x06hdpvvrd 1x3mjvfv80l 1x4akps67lz 1x6fggyt7ll 1x7nm9acgvw 1xdsmg78zxu 1xgej305sjq 1xh0gr37zvp 1xkoh24kywj 1xnhx7qzjqe 1xox9rz0vdl 1xpjyknr9b1 1xqimc2p0sd 1xqx5vwvx8m 1xsbged149d 1xslgdpeme2 1y1itbog0jm 1y3ng6x432x 1y40rqr8o9v 1yg8e9c42ur 1ylwndpx5af 1yr3cjugm95 1yt8ddzv6ce 1ytcylxekkk 1yxzeezs3dg 1yzbkjdtsrd 1z38ys3z2r 1z3phcwl5oh 1z6fhtkblzk 1z8mz5jzcrr 1z8pcrgfmfp 1z9in27yv2a 1zf0317ycz4 1zjx7zwggtb 1zmr6neptwn 1zquuk0q4fi 2010sxojpee 20b1axlxuag 20gowzwuwem 20jd76p8u4 20jnkk43viv 20m2gc43emz 20o7dlollli 20od28xp6sr 20or7034pdj 20r3yecrk62 20rge1g6h1h 20rqddo8iee 20wus6nvyah 20xo770g9up 20y5mgfgvy6 2105akb6d5n 2105efgagj3 2133vcfsfn 2140y0a8xv2 218h4j23d56 21bzkjmy9v5 21exhzxbpr9 21g20q27p3z 21k8qiwhes2 21lzuutfhts 21mowwnfjkp 21nk6vctw4a 21qzl6lf2op 21sk9xippgj 21tefmueq26 21vydlh57b0 21wbxmm183l 21yc9rgt3s1 220wujaixgt 227irovnykl 22dsho1932z 22e3dpdiww3 22n20flku6d 22o3escm1lg 22rqpzmkq6q 22v98cl4w6s 22xmadw1xd5 22y47qd8nvm 233w52j8uas 23gnj5j9zgl 23j5l8my3pa 23jltoikqd 23qaicnr33j 23qjzvp7ggf 23qwh73zq16 23s6nfm47my 23w3wjtegc 23zqv3lxshd 244kpu3igx2 246pcgvpkev 24bm1qk57e9 24d5barqjvn 24fy2ygk37g 24iysn6j7ht 24jvq9j3c3t 24k4dsyol8l 24kur7s0bpa 24o2gi73hg7 24t4o53gcb5 24y5lxn8z1t 24yge5kuxic 250nby9c221 252ux5t7rq1 253scse1zqj 256gt4d1st 257m470b15y 25bhvfo2og5 25dv8ygnc4i 25fkltww7ma 25oddwedgy2 25s2moc4b71 25ssi1lgur0 263aswxd47f 263mr5jtncn 264ro89vrgu 265hmnr2y6t 266zfuclq8n 2691pytvhjo 26bivevdku7 26ghn61lpwj 26iywspm8gv 26izcefocwy 26n9u4m8jb2 26nfnra1fdq 26nt5b2hw0d 26qezmv3wu1 26xsbjbae62 26z5vfxewv0 26zjv6jywnn 2737ngp5ic9 275o7nlh3cy 279qkpaiqdu 27jntxvtixk 27m7wr91vvt 27oz10fox6o 27ukjh4dc3m 27vhpe2z0qz 27wav3wu9kn 27x5ktp5928 27zqsk64meg 280ftfcyvdg 281uuc8fhm 282e6na51h 285eo7j2yl0 2875uvwcvh9 287tgdl2i0w 2880zcc4fdk 28blk4qt6fv 28hh5b704d0 28mhu5u9gl1 28nnc1mduim 28nx6ffw9jy 28siob87lex 28vx0oegbxc 290rpqhn3rd 292c6ondk2c 2985g338psd 299qle4sohy 29bl1ugxpi1 29iov0foj3e 29l9dhqrsfz 29mdrt9vwrk 29nspe9m34c 29o49h1wn3x 29qm6s7vahy 29tzp37rtwz 29um7wa90eq 29uryjiin16 29z9og6v5wg 29zkogba0q7 29zz3nhmpdc 2a0vheq3fwd 2ae8suo2n3g 2af85v0algf 2ainjm0rebk 2aliuxmehc 2aof23x4bjf 2arhty609xy 2ascjwiduc1 2avq2gc1080 2az288vhnz5 2b290vi381t 2b3h6rx9eq4 2b65vgzq6p 2b6it31o3t2 2b6n07besey 2b7u4eaauk9 2b9zpvoi476 2bb7wil6wkl 2bfx31s9itn 2bj0envlfcn 2blnbzzew2h 2bmdov9hjie 2bmlqdyfzd1 2bn8l31jxqe 2bzsdxjv3r4 2c26ucuf5j2 2c4u45fhwbq 2c6rdg3hh9u 2c939fsosqd 2ce07mph0hf 2cf2hhibhb5 2ciigi8vrmw 2ckkgh9amie 2cnmfwixet3 2d155deust4 2d255mcnkh9 2d6lwd1x77l 2d6o52pzvwp 2d6s1fkzy5 2dcgjubh8lz 2deackvxqnl 2dekaquq3v8 2dirlx48bfg 2dof16ltcs4 2dqem1lcoan 2dus58s2ghz 2dw2o04usy0 2dymbsv3k3k 2e28yejwu96 2e45h25ngmm 2e61ovyya55 2e6bohu6z0l 2e8y5ahspnx 2eaexd69pic 2eay9u8xkfi 2ecv6fmw45l 2edm85j6kpb 2ei90w08cb1 2ejumttqs3z 2ektvifrqm3 2er4q70iyvv 2etul7hxby 2f06wihkubd 2f1r27dyisf 2f3qkcg60bs 2f3vomggcz1 2f44esgd5zf 2fbxk4kh8yx 2fdr8n8i43f 2ff126nq7k1 2ffqaioqt2m 2fhxvkjh6lr 2fjrkiyliwn 2flf651vbyw 2fm0oum5gac 2foax82o8mz 2frqfc7z82x 2fuuadevi87 2g9xmz0sgzi 2gbwmwvsn7k 2gd3wtlsouz 2gd59p9imhg 2geslcv5l76 2ggdabdff5 2ghk1h9rewi 2gjh5f2wy2r 2gmkc7woej0 2gmkzt2zoak 2klflbizzq 2ofdsmawsf 2pidamtedb 2uzm0lgsk0 2vg9mucucd 2yofsssyvu 2ztmg203lq 3bdsydsq24 3js7bu8pn6 3ka79o6byy 3pdl3sk25k 3szxgroka8 3xqnfbby7l 41l6oj6a5i 44tras0mn3 47q7ro7ci9 483ay11c5v 4asi14zwnp 4c4spkq9bu 4cavlht81z 4g2jjylopb 4i8q7bf3p 4jqfgv2lra 4ohz4t7w9f 4rlcw1dpu9 4uoovfy9i7 4xevaltz1z 4xx9vnblnd 50luu570ms 53cqld2kbk 53gyt50szd 56dagzsaaz 56ludfey0l 5dkfyw8xzp 5gkroo1yn9 5j5z2xhi48 5mhdbk744x 5rzts8f8kj 5ztqe1s2yp 60dwnivcs4 63e1eiwhgy 699y2zm0vq 6bzvtk1p5w 6d0rpzf2kn 6eswkpbd7v 6jt8vmztzg 6kmd5391zv 6lwu0nm106 6lxaxum4yu 6o5bmt1ib7 6oz09qfejq 71mxfg0rxd 73cgkyn2nq 74pnwy3yll 78dc0b14me 792izxbbej 79fo4rtcax 7fjtehb3uu 7i1lhvk54g 7ictho1vxg 7myn9sub49 7ov7tzq0w6 7paf3hgo5a 7qw23fnn4a 7sz0oygdcb 7t2k9hdkoq 7tar1n91id 7tg6x0yim7 7v1we2v0f3 7y50m2gpa6 8661n0fct3 87sum1lkgo 8g2cb2lia5 8grjmp01md 8rpg0cchuh 8ty0tclap2 8ym3xlw403 8zqja1jm2h 92wkcbeaf4 93c1y6q6ff 94277lp0qe 942f93oo8c 96hx5nu784 9857g88bfb 98yvvym33g 9hws6okd5 9j5lw44vb6 9q9tegj0tc 9r3tf0ot38 9rlflsds3s 9stbyp81fq 9tfo3dpo1y 9vj625e8wg 9wowhxac93 9wy7san3c4 9ztw6x7ulq a0uf2ej0rg a5qbun0cgf a65z6hq08r a6t5v2yf6y a8288od2p2 a86iyn4i6s aal5cg2uvi actchho2z0 adgfu1qanj antlhxkptq aomuvp0g3s atrz52k63z au42vowmip aypc64k5il b143rna6d1 b6s7brce85 b78tzoh165 b8bw9mu27h b91hgazt22 b9a1xqa6wm bd37dj5atg bj036t0kme bka1u8lglj bnuwo9kyb bo8olwpxl4 btv1k5v39j c2qqoa131u c6yxt8p6wq c9iaaf2tit cfrocr9jit ciwh9r92o3 cloq1uzex0 crse55wg9p d19qw1eyr2 d3em1z9ar9 d4zy30a0vi d5wlm6hw3j da445j7if0 dcgmzndcme djypg9r8ub dk0o8kz8mz dlkfltjej2 dndflaqoqi do8puj89cy dq4d9u8ul8 dsoytkjczv dwekptwkqa dx8ufe2rxf dxsa4prtiw dzne9jj07m dzvjkd82bs e7ny9810fv ee3xvtma67 ee9stjhgle ef4m4mvw00 ef8oq05czp efh2f7jefx egefh44rxd eh6gub9se6 enwjkz8vju erirxjugvw esrb6hgeje etpchnqxez etyv9ariwy eu9clny16i evd4pqru9l f1a834ws0o f1yxs0gx1k f7v61cr9cv fd04van058 fdfmhe3ayz fg0r6zjawf fh1hi1w6u2 fjelgs9xr6 fjlwwdrpjj fjses7bdfw fmp20couhu fn7tsgv1wh fqee7fhmtg fv09bro3g0 fx3kgsiaz g0m4x3cgum g48x5kamrk g4gl1dvowa g5jlbib0l1 g6vzm706s1 gfr3nftbm3 gj49e7rtrz gk2ort1olm gmbj9v6kim gmkg3gvtk1 gmzeswxngg gs3yu0lges gsfjfh2osf gsmqq30qpq gsmtscbr8p gssh5mnnon guc8fb7m33 gwajhwjqsl gxl5p4tb1z h0tvst0ilz h123l9kcno h9f3kkvuts ha9oclcjib hd8pjv8qgp herv0kmzpb hg80pjm9g9 hhpv5w72cz hmgh3ckb9m hmoxz16iju hnrlditquf hrl8rqomvs ht12xf90y hvmn328gh6 hwm22myuug hxacdnmhvg hxwemfm4mu hy1pkbtw69 i2m38tnxai i7a3agjxad i7lmoaskoq i9qxeb6o01 ib7oaz04ex iecejh40ey ifx57hngap igm99pcom5 ipxq6is6e4 ir4wsrezwb is0y5p5v4c iulklgrtkf iyb88k2on iyg2aiqixk iyk9w4kcz8 iyrdknmkhr j170ustejx j22tvkerpf je9ct2bq9a jgb1qbeomp jglh60x4h0 jh0zuhul0v jiru2z5d2n jiwrufl493 jpdaiwp58 jql3yk2yjt jqvy1036os jwqnke7nn1 jyvecwofur jz68cr32zs k1ql36zfl7 k3s2ppn2qh k5c9xfcpy0 k6qottp9qb k7jlr8xb9m k7r8w8rtjn kebvyghk00 kgcpnzkb27 knrknk1xqw ko4qa010pf kol0t44hnh kwbt1rx4hm ky343wl0q0 l4yvivuwg2 l5rh3988il lapef6t5y4 ldhq4qq3wh lgkua6268k lhn1kvkhfz li7j8fwrkm lj1grvp75s ljc459udr0 lkjjcj949z ll5ag9d25k lo2dndmfp9 lp9h6qakvt lptriyds0b lpyeito3i2 lqnunjfnl5 ltpdysm5an lxxqcgt3ei m21u9wk80y m4s9jvd2vw mb6owzyks8 mdg33gcmc3 mdo9c7uvxb me8ikqtuo mg10wbqn22 mmdt2ytn6s mnrgld83y9 mqwktd066z mu3jenxjiu mzethmv4tj n0kz1aggwb n0m2w4bgs0 n453m7v9s8 n96gifmbyr nfod3wcsrr nh752j8uvb nhay6dknwd nhm7jyzbo4 nhrffq1972 nliw596i9c nofnw25cdv noqpzdupbg o5p2h3sa0l o8rj6o7obg oaor8eylbz ob0lmwn5mp ocspcy1dhf oddppnixkg odzwdgt9l9 ogbgdr2l0t ok6ir33jnb ol1zp7myxp olsmqclxiq omt3n9egc3 op9mwlbwa0 oq575pxmxp p72qflpn9y pac16v3i13 pb6egivezx pc48b9dfw6 pfji9z6oh3 ph71z4qnni pisoulry4b piz8w9kzx7 pj2ce6npp9 pjr4m9sl7c pmd697gya3 pogeufdhy7 pr2pthx6xl pr7vcxineb ptmz75rnh0 pudg7vlb7x pup3ta77rx pyqg18n6y2 pzcbp4bdpf q0jfkw63v8 q14c1u9m5c q2zd08stnp q8dovvbclg qalf49qcjy qh4ux30sm3 qmytlp1xis qo2k6p366x qpk64cdv6x qv9hzcvkv5 qvvd3sn4x2 qypcglkfni r21n6stwvx r4axud7xyc r56g9s8iqu r7371twt8l remutkgmun ren5ogn54r ro72edpnid rpzplb8fri rqsk82eg46 rst21mg9zh s11ewg7lxi s1eow7jlut s2rs4kueg8 se0y025za5 sglye6zo3e sjb4z63we2 slflkru5nr spc2wj6mb1 sqjnbzt5lw srhyv346xg st3urkpmms sudnlrfyn1 sx0tzvv7yw t1d9ph379s t53isuvb5h tih3qme2yt tlqzill3m3 tlt1hv8gu0 tom2iplelz tr865ztbnm tuepbavz55 tuwk78j733 tvnzvmrpzt twnnq0122m txpray4d5q u045qlhxjz u1jcjoza7c u3hxyzdnqc u3jz699e60 u8mi68i25 u9jso20r6s ubz3li4e7z uc1zb56dvd uduimmxxtm uei0usxbqt ur4v9e2kyt urokhlt3uo us06iad94y usr5kyd3n3 utrbu2xo4u uwvzwmvivb v3lyz142to v7vx8njdky v8aw4b6v3f v9zxyft42h va3ar3ahtw vdmo1m8dcj vks5ctb1qb vpwubrb0m4 vqp1kzt76l w1lreukrlq w5l2217gf2 w6in40kcgd w6l0pai772 w6zg9p2e4p w7zzf1frfn w85f5nhjlp w8gkznshf w9zn1f795j wa0wf1nzdi wakkodynys wbfylfo8bx wi9go11aaz wiikb72sxz wlvzempgy5 wnz99zxeuy wqmpedms1q wt7o79ettk wu3uln4th4 wxl3q8rkrm wzsogwww7j x1frhyncgx x6g4zp35bx xbx03575ee xelclfdgrd xf14guc2gm xijsb55w87 xu0hb0b4sl xxq2d5vcq8 xy5wncntf1 y0rf8m6moe yacohe5yjh ye774qgp2n yfvb9detmp yhedyngfqs yj3ocpjrc2 yky673iduc ymualdo3zh ypn971sx1e ysagla52yg yuryutuqp1 yvffoe3tbr yz8ka3qfm2 z5fgcsq0s3 z76383369o zauk16wu7n zer6zitd9j zhg6sqkc2i zi76oyc3bm zk01aol2el zkj537qmsp znse3b1jfv zp6bf1mnfe zp79f6i4te zsk1eyaal ztoq5kgwio"/*fin*/.split(" "));
  function clipId(key){
    let a=0xdeadbeef,b=0x41c6ce57;
    for(let i=0;i<key.length;i++){const c=key.charCodeAt(i);a=Math.imul(a^c,2654435761);b=Math.imul(b^c,1597334677);}
    a=Math.imul(a^(a>>>16),2246822507)^Math.imul(b^(b>>>13),3266489909);
    b=Math.imul(b^(b>>>16),2246822507)^Math.imul(a^(a>>>13),3266489909);
    return (4294967296*(2097151&b)+(a>>>0)).toString(36);
  }
  const hasKey=key=>clips.has(clipId(key));
  const urlOf=key=>new URL("clips/"+clipId(key)+".mp3?v="+version,root).href;
  /* Un solo reproductor: el primer toque lo habilita y sirve para el resto de la visita. */
  const audio=new Audio();audio.preload="auto";
  const SILENCE="data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=";
  let playing=false,unlocked=false,turn=0,queue=[],busy=false;
  const synth=window.speechSynthesis;
  const female = /female|femenin|zira|hazel|hanako|jenny|aria|michelle|emma|ava|samantha|victoria|karen|tessa|moira|joana|salom[eé]|dalia|paulina|monica|mónica|elvira|helena|sabina|paloma|isabella|ximena|mari[aá]|laura|conchita|luciana|soledad|angelica|angélica|zuzana/i;
  const high = /natural|enhanced|premium|neural/i;
  function voiceFor(lang) {
    const langType=language(lang),wanted=langType==="en"?"en-us":"es-co";
    const list=(synth?.getVoices()||[]).filter(v=>v.localService&&v.lang.toLowerCase().startsWith(langType));
    const best=list.map((v,i)=>({v,i,score:(female.test(v.name)?12:0)+(high.test(v.name)?5:0)+(v.lang.toLowerCase().replace("_","-")===wanted?3:0)}))
      .sort((a,b)=>b.score-a.score||a.i-b.i);
    return best[0]?.v||null;
  }
  function stop() {
    ++turn;busy=false;queue=[];
    if(playing){playing=false;audio.onended=audio.onerror=audio.onplaying=null;audio.pause();}
    synth?.cancel();
  }
  function flush(){
    if(busy||!queue.length)return;
    const job=queue.shift(),token=turn;
    if(job.character==="chispita"&&window.ChispitaHost?.enabled===false){flush();return;}
    busy=true;
    const current=()=>token===turn;
    const done=(error)=>{
      if(!current())return;
      playing=false;busy=false;
      if(error)job.onerror?.({error});else job.onend?.();
      flush();
    };
    const started=()=>{if(current())job.onstart?.();};
    const local=()=>{
      if(!current())return;
      const v=voiceFor(job.lang);
      if(!v||!window.SpeechSynthesisUtterance){done("voice-unavailable");return;}
      try{
        const u=new SpeechSynthesisUtterance(job.text);
        u.voice=v;u.lang=v.lang;u.rate=job.rate;u.volume=1;u.pitch=job.character==="chispita"?1.28:1;
        u.onstart=started;u.onend=()=>done();
        u.onerror=e=>done(e.error||"synthesis-failed");synth.speak(u);
      }catch{done("synthesis-failed");}
    };
    if(!hasKey(job.key)){local();return;}
    let settled=false;
    const fail=()=>{
      if(settled||!current())return;
      settled=true;clearTimeout(timer);playing=false;audio.onended=audio.onerror=audio.onplaying=null;audio.pause();local();
    };
    const timer=setTimeout(fail,3800);
    playing=true;
    audio.onplaying=()=>{if(settled||!current())return;settled=true;clearTimeout(timer);unlocked=true;started();};
    audio.onended=()=>{clearTimeout(timer);done();};
    audio.onerror=()=>{if(settled)done("synthesis-failed");else fail();};
    audio.src=urlOf(job.key);
    // Más lento sin cambiar el tono, para que la voz siga sonando natural.
    audio.preservesPitch=audio.webkitPreservesPitch=true;
    audio.defaultPlaybackRate=audio.playbackRate=job.rate<.78?.8:job.rate<.84&&job.character!=="chispita"?.9:1;
    audio.play().catch(fail);
  }
  function unlock(){
    if(unlocked||playing||busy)return;
    unlocked=true;audio.src=SILENCE;audio.play().catch(()=>{unlocked=false;});
  }
  function speak(text,opts={}){
    if(opts.character==="chispita"&&window.ChispitaHost?.enabled===false)return true;
    const line=String(text??"").trim().replace(/_+/g," blank ");
    if(!line)return false;
    const lang=opts.lang||"en-US",key=language(lang)+"|"+normalize(line),recorded=hasKey(key);
    if(!opts.queue)stop();
    if(!recorded&&!voiceFor(lang))return false;
    queue.push({...opts,text:line,lang,key,rate:opts.rate??.86});flush();
    return true;
  }
  synth?.getVoices();
  window.addEventListener("pagehide",stop);
  document.addEventListener("visibilitychange",()=>{if(document.hidden)stop();});
  window.ChisVoice=Object.freeze({speak,stop,unlock,voiceFor,urlFor:(t,lang)=>{const key=language(lang)+"|"+normalize(t);return hasKey(key)?urlOf(key):"";},isBusy:()=>busy||!!queue.length,hasClip:(t,lang)=>hasKey(language(lang)+"|"+normalize(t))});
})();
