"""Writes public/data/seed.json, the site's starting content. Run from the project root.
Once the site is live, content is edited on the #admin page and this file only fills documents never saved there."""
import json
def rect(a, b, c, d): return [[a, b], [c, b], [c, d], [a, d]]
def plot(i, name, type, owner, desc, *r, **k): return dict(id=f"p{i}", name=name, type=type, owner=owner, desc=desc, hidden=False, points=rect(*r), **k)
seed = {
 "site": {
  "notice": "The server is resetting for a new season. The Empire is preparing its founding, and these records will fill in once the gates open.",
  "capital": "Constantinople", "serverName": "Bartol SMP", "ip": "play.bartolsmp.net", "status": "Opening soon", "version": "", "discord": "",
  "join": "The new season has not opened yet. When it does, add this address to your Minecraft server list, join, and ask the Emperor or the Grand Vizier for an invitation. Citizenship is by invitation only."
 },
 "offices": [
  dict(rank=1, title="Emperor", style="Padishah", username="BedaZ", seat="Constantinople, the capital", duties="Decides on wars, alliances and major expansions, and always has the last word on war.", proposed=False),
  dict(rank=2, title="Grand Vizier", style="Sadrazam", username="", seat="Ankara or Constantinople, to be decided", duties="Co-leads the Empire and runs it in the Emperor's absence. Greets new players, coordinates builds and keeps the upkeep topped up.", proposed=False),
  dict(rank=3, title="Lord Treasurer", style="Defterdar", username="", seat="The Trade District", duties="Manages the economy, the chest shops of Constantinople and the farms that pay for the Empire's upkeep.", proposed=False),
  dict(rank=3, title="Imperial Architect", style="Mimar Ağa", username="", seat="Infrastructure and roads", duties="Designs the walls, harbour and palace, and the highways linking Constantinople to Ankara.", proposed=False),
  dict(rank=3, title="Warden of the Strait", style="Kaptan Pasha", username="", seat="Smyrna and the border forts", duties="Commands defence and PvP gear, scouts the neighbours and protects the Empire's claims from raiders.", proposed=False),
  dict(rank=3, title="Imperial Envoy", style="Reis Efendi", username="", seat="The foreign office", duties="Speaks for the Empire abroad, looks after its place in the UAR and keeps the treaty archive.", proposed=True),
 ],
 "ranks": [
  dict(level=1, title="Emperor", style="Padishah", who="One seat, for the ruler of Anatol", duties="Decides on war, alliances and expansion, with the last word on war.", appointed="The throne", proposed=False),
  dict(level=2, title="Grand Vizier", style="Sadrazam", who="One seat", duties="Governs day to day and stands in for the Emperor.", appointed="The Emperor", proposed=False),
  dict(level=3, title="Imperial Council", style="Divan", who="The Grand Vizier, Lord Treasurer, Imperial Architect and Warden of the Strait, with an Envoy proposed", duties="Runs the branches of the state. Can overrule the Emperor if all agree, but never on war.", appointed="The Emperor", proposed=False),
  dict(level=4, title="Governor", style="Beylerbey", who="One for each city outside the capital, such as Ankara and Smyrna", duties="Runs a city, hands out its plots and answers for its upkeep.", appointed="The Emperor, on the Grand Vizier's advice", proposed=True),
  dict(level=5, title="Judge", style="Kadi", who="One or more", duties="Hears disputes over land, theft and griefing.", appointed="The Emperor", proposed=True),
  dict(level=6, title="Captain of the Guard", style="Ağa", who="One for each garrison", duties="Leads the Janissaries under the Warden of the Strait.", appointed="The Warden of the Strait", proposed=True),
  dict(level=6, title="Guild Master", style="Kethüda", who="One for each trade, such as builders, miners and merchants", duties="Organises the guild's work and supplies.", appointed="The Lord Treasurer or Imperial Architect", proposed=True),
  dict(level=7, title="Janissary", style="Yeniçeri", who="Citizens who serve in the guard", duties="Defends the walls, the strait and fellow citizens.", appointed="The Captain of the Guard", proposed=True),
  dict(level=7, title="Guild Member", style="Esnaf", who="Citizens who practise a trade", duties="Builds, farms, mines or trades for the Empire.", appointed="The Guild Master", proposed=True),
  dict(level=8, title="Citizen", style="Vatandaş", who="Every full member of the nation", duties="Owns a plot, pays no taxes and votes on changes to the constitution.", appointed="The Emperor or Grand Vizier, by invitation", proposed=True),
  dict(level=9, title="Newcomer", style="Misafir", who="Players who hold an invitation", duties="Settles in and learns the laws before accepting citizenship.", appointed="The Emperor or Grand Vizier", proposed=True),
 ],
 "constitution": [
  dict(title="The Empire", settled=True, body="The nation is named **Imperial Anatol**. Its capital is Constantinople.\n\nIts banner is a gold star of four points on a black field."),
  dict(title="The State", settled=True, body="Imperial Anatol is a monarchy advised by a council. The Emperor rules, the Council advises and can restrain the Emperor, and the citizens approve any change to this constitution."),
  dict(title="The Emperor", settled=True, body="The Emperor is the head of the nation and decides on wars, alliances and major expansions.\n\nThe Emperor's word on war is final. Any other decision stands unless the Council overrules it under Article 5."),
  dict(title="The Grand Vizier", settled=True, body="The Grand Vizier is co-leader of the Empire and governs in the Emperor's absence. The Grand Vizier welcomes new players, coordinates building and keeps the nation's upkeep paid."),
  dict(title="The Imperial Council", settled=True, body="The Emperor appoints the Council. Its members are the Grand Vizier and three officers:\n\n- **The Lord Treasurer** manages the economy, the shops and the farms that fund the Empire's upkeep.\n- **The Imperial Architect** designs the walls, harbour, palace and highways.\n- **The Warden of the Strait** commands defence, scouting and the protection of claims.\n\nThe Council may overrule the Emperor only when every member agrees and at least three seats are filled. It may never overrule the Emperor on war."),
  dict(title="Citizenship", settled=True, body="Citizenship is by invitation only. The Emperor or the Grand Vizier gives the invitation, and a player becomes a citizen by accepting it."),
  dict(title="Rights and Duties", settled=True, body="Every citizen has the right to:\n\n- own a plot\n- live free of taxes\n- receive a trial before being exiled for betrayal\n- vote on changes to this constitution\n\nEvery citizen has the duty to:\n\n- respect the property and builds of others\n- keep the Empire's plans and defences secret\n- give notice before a long absence"),
  dict(title="Land and Property", settled=True, body="Citizens own their plots and may build on them freely. The Crown may reclaim a plot when it is needed for the Empire or when its owner is exiled.\n\nA plot also returns to the Crown when its owner has been inactive for 30 days without giving notice."),
  dict(title="The Treasury", settled=True, body="The Empire takes no taxes from its citizens. Upkeep and public works are paid for by the Empire's farms and shops, and by gifts given freely.\n\nThe Lord Treasurer keeps the treasury and answers to the Emperor for it."),
  dict(title="Law and Justice", settled=True, body="The law of the Empire is light. Small disputes are settled by talking, and punishment is kept for real harm.\n\n- **Theft and griefing:** the offender repays or repairs the damage. An offender who does it again is exiled.\n- **Betrayal and spying:** the accused is given a trial and, if found guilty, exiled.\n\nTrials are heard by a Judge, or by the Emperor when no Judge has been appointed."),
  dict(title="War and Peace", settled=True, body="Imperial Anatol does not fight wars of conquest. It goes to war only to defend itself and its allies.\n\nOnly the Emperor may declare war or make peace. Every war and treaty is recorded in the War and Treaty Archive."),
  dict(title="Succession", settled=True, body="The Emperor names an heir, who takes the throne if the Emperor steps down or leaves for good.\n\nIf no heir has been named, the Grand Vizier rules until the Council chooses a new Emperor."),
  dict(title="Amendment", settled=True, body="The Emperor may propose a change to this constitution after hearing the Council. The change becomes law when more than half of the citizens who vote approve it."),
 ],
 "alliances": [dict(name="United Arab Republic", short="UAR", standing="Observer Nation", note="An alliance of Arab nations on the server. Imperial Anatol follows its affairs as an observer.")],
 "nations": [
  dict(name=n, leader=l, username="", flag=f"img/{f}.svg", relation="UAR Member", note="") for n, l, f in [
   ("Syria", "Octane and Agrar", "sy"), ("Egypt", "Tillis", "eg"), ("Morocco", "lmrafun", "ma"), ("Kingdom of Saudi Arabia", "Saad", "sa"), ("Palestine", "Cistian", "ps")]
 ],
 "archive": [dict(title="Observer status in the United Arab Republic", kind="Accession", date="", parties="Imperial Anatol and the United Arab Republic", outcome="In force", body="Imperial Anatol holds the standing of Observer Nation in the United Arab Republic, whose members are Syria, Egypt, Morocco, the Kingdom of Saudi Arabia and Palestine.")],
 "news": [dict(id="n1", title="The Empire opens its public record", date="2026-12-27", category="Announcement", cover="img/skyline.png", draft=False, body="Imperial Anatol now has an official seat of record. Laws, treaties, maps and announcements will be published here.\n\nThe server is resetting for its next season, and the Empire will be founded when it opens. Until then:\n\n- **Council seats are open.** The Grand Vizier, Lord Treasurer, Imperial Architect and Warden of the Strait have yet to be named.\n- **The constitution is written.** All 13 articles can be read on the Constitution page.\n- **The Empire remains an Observer Nation** in the United Arab Republic.")],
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
