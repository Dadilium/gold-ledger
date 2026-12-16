"""Build data/nodes.json from QuestieDB's foreverObjectDB.lua.
Usage: python3 tools/build_nodes.py path/to/foreverObjectDB.lua data/nodes.json"""
import json,subprocess,sys,os
raw=sys.argv[2]+'.raw'
subprocess.run([sys.executable,'-I',os.path.join(os.path.dirname(__file__),'parse_nodes.py'),sys.argv[1],raw],check=True)
nodes=json.load(open(raw));os.remove(raw)
Z={1:("Dun Morogh","DunMorogh_c60"),3:("Badlands","Badlands_c60"),4:("Blasted Lands","BlastedLands_c60"),8:("Swamp of Sorrows","SwampofSorrows_c60"),
10:("Duskwood","Duskwood_c60"),11:("Wetlands","Wetlands_c60"),12:("Elwynn Forest","Elwynn_c60"),14:("Durotar","Durotar_c60"),15:("Dustwallow Marsh","DustwallowMarsh_c60"),
16:("Azshara","Azshara_c60"),17:("The Barrens","Barrens_c60"),28:("Western Plaguelands","WesternPlaguelands_c60"),33:("Stranglethorn Vale","Stranglethorn_c60"),
36:("Alterac Mountains","Alterac_c60"),38:("Loch Modan","LochModan_c60"),40:("Westfall","Westfall_c60"),41:("Deadwind Pass","DeadwindPass_c60"),44:("Redridge Mountains","Redridge_c60"),
45:("Arathi Highlands","Arathi_c60"),46:("Burning Steppes","BurningSteppes_c60"),47:("The Hinterlands","Hinterlands_c60"),51:("Searing Gorge","SearingGorge_c60"),
85:("Tirisfal Glades","Tirisfal_c60"),130:("Silverpine Forest","Silverpine_c60"),139:("Eastern Plaguelands","EasternPlaguelands_c60"),141:("Teldrassil","Teldrassil_c60"),
148:("Darkshore","Darkshore_c60"),215:("Mulgore","Mulgore_c60"),267:("Hillsbrad Foothills","Hillsbrad_c60"),331:("Ashenvale","Ashenvale_c60"),357:("Feralas","Feralas_c60"),
361:("Felwood","Felwood_c60"),400:("Thousand Needles","ThousandNeedles_c60"),405:("Desolace","Desolace_c60"),406:("Stonetalon Mountains","StonetalonMountain_c60"),
440:("Tanaris","Tanaris_c60"),490:("Un'Goro Crater","UnGoroCrater_c60"),493:("Moonglade","Moonglade_c60"),618:("Winterspring","Winterspring_c60"),1377:("Silithus","Silithus_c60"),
1638:("Thunder Bluff","ThunderBluff_c60")}
ORE_ITEM={"Copper Vein":"Copper Ore","Tin Vein":"Tin Ore","Silver Vein":"Silver Ore","Iron Deposit":"Iron Ore","Gold Vein":"Gold Ore","Mithril Deposit":"Mithril Ore",
"Truesilver Deposit":"Truesilver Ore","Small Thorium Vein":"Thorium Ore","Rich Thorium Vein":"Thorium Ore","Dark Iron Deposit":"Dark Iron Ore",
"Incendicite Mineral Vein":"Incendicite Ore","Lesser Bloodstone Deposit":"Lesser Bloodstone Ore"}
out={"zones":{},"nodes":{}}
for n,zs in nodes.items():
    zs={z:p for z,p in zs.items() if int(z) in Z and p}
    if not zs:continue
    out["nodes"][n]={"type":"ore" if n in ORE_ITEM else "herb","item":ORE_ITEM.get(n,n),"z":zs}
    for z in zs:out["zones"][z]={"name":Z[int(z)][0],"map":"WorldMap-"+Z[int(z)][1]+".jpg"}
json.dump(out,open(sys.argv[2],'w'),separators=(',',':'))
print(len(out["nodes"]),"nodes",len(out["zones"]),"zones")
