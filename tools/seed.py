"""Writes public/data/seed.json, the site's starting content. Run from the project root.
Once the site is live, content is edited on the #admin page and this file only fills documents never saved there."""
import json
def rect(a, b, c, d): return [[a, b], [c, b], [c, d], [a, d]]
def plot(i, name, type, owner, desc, *r, **k): return dict(id=f"p{i}", name=name, type=type, owner=owner, desc=desc, hidden=False, points=rect(*r), **k)
seed = {
 "site": {
  "notice": "The server is resetting for a new season. The Empire is preparing its founding, and these records will fill in once the gates open.",
  "capital": "Constantinople", "serverName": "Bartol SMP", "ip": "play.bartolsmp.net", "status": "Opening soon", "version": "", "discord": "",
  "join": "The new season has not opened yet. When it does, add this address to your Minecraft server list, join, and ask for the Emperor or the Grand Vizier in chat."
 },
 "offices": [
  dict(rank=1, title="Emperor", style="Padishah", username="BedaZ", seat="Constantinople, the capital", duties="Holds the final say on wars, alliances and major expansions.", proposed=False),
  dict(rank=2, title="Grand Vizier", style="Sadrazam", username="", seat="Ankara or Constantinople, to be decided", duties="Co-leads the Empire and runs it in the Emperor's absence. Greets new players, coordinates builds and keeps the upkeep topped up.", proposed=False),
  dict(rank=3, title="Lord Treasurer", style="Defterdar", username="", seat="The Trade District", duties="Manages the economy, the chest shops of Constantinople and the farms that pay for taxes and upkeep.", proposed=False),
  dict(rank=3, title="Imperial Architect", style="Mimar Ağa", username="", seat="Infrastructure and roads", duties="Designs the walls, harbour and palace, and the highways linking Constantinople to Ankara.", proposed=False),
  dict(rank=3, title="Warden of the Strait", style="Kaptan Pasha", username="", seat="Smyrna and the border forts", duties="Commands defence and PvP gear, scouts the neighbours and protects the Empire's claims from raiders.", proposed=False),
  dict(rank=3, title="Imperial Envoy", style="Reis Efendi", username="", seat="The foreign office", duties="Speaks for the Empire abroad, looks after its place in the UAR and keeps the treaty archive.", proposed=True),
 ],
 "ranks": [
  dict(level=1, title="Emperor", style="Padishah", who="One seat, for the ruler of Anatol", duties="Final authority over war, alliances and expansion.", appointed="The throne", proposed=False),
  dict(level=2, title="Grand Vizier", style="Sadrazam", who="One seat", duties="Governs day to day and stands in for the Emperor.", appointed="The Emperor", proposed=False),
  dict(level=3, title="Imperial Council", style="Divan", who="The Lord Treasurer, Imperial Architect and Warden of the Strait, with an Envoy proposed", duties="Each member runs one branch of the state.", appointed="The Emperor", proposed=False),
  dict(level=4, title="Governor", style="Beylerbey", who="One for each city outside the capital, such as Ankara and Smyrna", duties="Runs a city, hands out its plots and answers for its upkeep.", appointed="The Emperor, on the Grand Vizier's advice", proposed=True),
  dict(level=5, title="Judge", style="Kadi", who="One or more", duties="Hears disputes over land, theft and griefing.", appointed="The Emperor", proposed=True),
  dict(level=6, title="Captain of the Guard", style="Ağa", who="One for each garrison", duties="Leads the Janissaries under the Warden of the Strait.", appointed="The Warden of the Strait", proposed=True),
  dict(level=6, title="Guild Master", style="Kethüda", who="One for each trade, such as builders, miners and merchants", duties="Organises the guild's work and supplies.", appointed="The Lord Treasurer or Imperial Architect", proposed=True),
  dict(level=7, title="Janissary", style="Yeniçeri", who="Citizens who serve in the guard", duties="Defends the walls, the strait and fellow citizens.", appointed="The Captain of the Guard", proposed=True),
  dict(level=7, title="Guild Member", style="Esnaf", who="Citizens who practise a trade", duties="Builds, farms, mines or trades for the Empire.", appointed="The Guild Master", proposed=True),
  dict(level=8, title="Citizen", style="Vatandaş", who="Every full member of the nation", duties="Owns a plot, follows the law and enjoys the Empire's protection.", appointed="The Grand Vizier", proposed=True),
  dict(level=9, title="Newcomer", style="Misafir", who="Players who have just arrived", duties="Settles in and learns the laws before becoming a citizen.", appointed="Joins freely", proposed=True),
 ],
 "constitution": [
  dict(title="The Empire", settled=True, body="The nation is named **Imperial Anatol**. Its capital is Constantinople.\n\nIts banner is a gold star of four points on a black field."),
  dict(title="The Emperor", settled=True, body="The Emperor is the head of the nation and holds the final say on:\n\n- wars\n- alliances\n- major expansions"),
  dict(title="The Grand Vizier", settled=True, body="The Grand Vizier is co-leader of the Empire and governs in the Emperor's absence. The Grand Vizier welcomes new players, coordinates building and keeps the nation's upkeep paid."),
  dict(title="The Imperial Council", settled=True, body="Three officers sit on the Council beneath the Grand Vizier:\n\n- **The Lord Treasurer** manages the economy, the shops and the farms that fund taxes and upkeep.\n- **The Imperial Architect** designs the walls, harbour, palace and highways.\n- **The Warden of the Strait** commands defence, scouting and the protection of claims."),
  dict(title="Ideology and the state", settled=False, body="How the Empire describes itself, and how much power is shared with the Council."),
  dict(title="Citizenship", settled=False, body="Who may join, how a newcomer becomes a citizen, and whether citizens may belong to other nations."),
  dict(title="Rights and duties", settled=False, body="What every citizen is promised, and what the Empire expects in return."),
  dict(title="Land and property", settled=False, body="Who owns plots, how they are granted, and what happens when an owner goes inactive."),
  dict(title="Taxes and the treasury", settled=False, body="What citizens pay, and how the Empire's money is spent."),
  dict(title="Law and punishment", settled=False, body="How theft, griefing, betrayal and other crimes are judged."),
  dict(title="War and peace", settled=False, body="How war is declared, and how prisoners, raids and surrenders are handled."),
  dict(title="Succession and amendment", settled=False, body="Who inherits the throne, and how this constitution can be changed."),
 ],
 "alliances": [dict(name="United Arab Republic", short="UAR", standing="Observer Nation", note="An alliance of Arab nations on the server. Imperial Anatol follows its affairs as an observer.")],
 "nations": [
  dict(name=n, leader=l, username="", flag=f"img/{f}.svg", relation="UAR Member", note="") for n, l, f in [
   ("Syria", "Octane and Agrar", "sy"), ("Egypt", "Tillis", "eg"), ("Morocco", "lmrafun", "ma"), ("Kingdom of Saudi Arabia", "Saad", "sa"), ("Palestine", "Cistian", "ps")]
 ],
 "archive": [dict(title="Observer status in the United Arab Republic", kind="Accession", date="", parties="Imperial Anatol and the United Arab Republic", outcome="In force", body="Imperial Anatol holds the standing of Observer Nation in the United Arab Republic, whose members are Syria, Egypt, Morocco, the Kingdom of Saudi Arabia and Palestine.")],
 "news": [dict(id="n1", title="The Empire opens its public record", date="2026-12-27", category="Announcement", cover="img/skyline.png", draft=False, body="Imperial Anatol now has an official seat of record. Laws, treaties, maps and announcements will be published here.\n\nThe server is resetting for its next season, and the Empire will be founded when it opens. Until then:\n\n- **Council seats are open.** The Grand Vizier, Lord Treasurer, Imperial Architect and Warden of the Strait have yet to be named.\n- **The constitution is being written.** The settled articles can already be read on the Constitution page.\n- **The Empire remains an Observer Nation** in the United Arab Republic.")],
 "gallery": [dict(title=t, caption=c, image="") for t, c in [("The Palace", "Seat of the Emperor"), ("The Harbour", "Gateway to the strait"), ("The City Walls", "The defences of Constantinople"), ("The Trade District", "Home of the chest shops")]],
 "map": {
  "image": "img/sample-map.png", "width": 512, "height": 512, "scale": 1, "originX": 0, "originZ": 0, "showCoords": True, "sample": True,
  "plots": [
   plot(1, "The Palace", "Government", "The Crown", "Seat of the Emperor and meeting place of the Council.", 188, 80, 288, 140),
   plot(2, "Embassy House", "Government", "The Crown", "Rooms for visiting nations.", 88, 80, 154, 138),
   plot(3, "Grand Bazaar", "Trade", "Lord Treasurer", "Chest shops and market stalls.", 190, 166, 290, 238),
   plot(4, "Builders' Quarter", "Homes", "Citizens", "Six starter homes near the bazaar.", 84, 164, 166, 226),
   plot(5, "Harbour Quarter", "Homes", "Unclaimed", "Four plots waiting for owners.", 84, 266, 150, 330),
   plot(6, "The Garrison", "Defence", "Warden of the Strait", "Barracks, armoury and training yard.", 188, 268, 286, 336),
   plot(7, "Wheat Fields", "Farms", "Lord Treasurer", "Feeds the city.", 86, 364, 156, 420),
   plot(8, "The Harbour", "Transport", "Imperial Architect", "Warehouse and two piers on the strait.", 194, 366, 354, 414),
  ]},
}
json.dump(seed, open("public/data/seed.json", "w"), ensure_ascii=False, indent=1)
