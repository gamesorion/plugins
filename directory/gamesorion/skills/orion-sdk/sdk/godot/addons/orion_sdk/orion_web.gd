extends Node
class_name OrionWeb
## Godot 4 WEB adapter. Add as an autoload; include bridge.js in the Web HTML shell.
signal request_completed(request_id: int, result: Dictionary)
signal pause_changed(paused: bool)
## name is "friends", "inbox" or "invited" (data.count, data.itemId).
signal social_changed(name: String, data: Dictionary)
## name is "join", "leave", "away", "back", "host", "message" (data.from, data.data) or "closed" (data.reason).
signal room_changed(name: String, data: Dictionary)
var _bridge: JavaScriptObject
var _callback: JavaScriptObject
var _next_id := 0
var _was_paused := false
var _was_muted := false
var _platform_paused := false

func _ready() -> void:
	process_mode = Node.PROCESS_MODE_ALWAYS
	if OS.has_feature("web"):
		_bridge = JavaScriptBridge.get_interface("OrionGodot")
		_callback = JavaScriptBridge.create_callback(_receive)
		if _bridge != null:
			_bridge.attach(_callback)

func _receive(args: Array) -> void:
	var event = JSON.parse_string(str(args[0]))
	if not event is Dictionary:
		return
	if event.get("event") == "pause":
		var value := bool(event.get("paused", false))
		if value == _platform_paused:
			return
		_platform_paused = value
		if value:
			_was_paused = get_tree().paused
			_was_muted = AudioServer.is_bus_mute(0)
			get_tree().paused = true
			AudioServer.set_bus_mute(0, true)
		else:
			get_tree().paused = _was_paused
			AudioServer.set_bus_mute(0, _was_muted)
		pause_changed.emit(value)
	elif event.get("event") == "social":
		social_changed.emit(str(event.get("name", "")), event.get("data", {}))
	elif event.get("event") == "room":
		room_changed.emit(str(event.get("name", "")), event.get("data", {}))
	else:
		request_completed.emit(int(event.get("id", 0)), event)

func request(method: String, arguments: Array = []) -> Dictionary:
	if _bridge == null:
		return {"ok": false, "error": {"code": "UNAVAILABLE", "message": "Orion Web bridge is unavailable."}}
	_next_id += 1
	var request_id := _next_id
	_bridge.request(request_id, method, JSON.stringify(arguments))
	while true:
		var reply = await request_completed
		if int(reply[0]) == request_id:
			return reply[1]
	return {}

func initialize() -> Dictionary:
	# Module scripts can finish after the engine enters its first scene.
	if OS.has_feature("web") and _bridge == null:
		for attempt in range(100):
			_bridge = JavaScriptBridge.get_interface("OrionGodot")
			if _bridge != null:
				_bridge.attach(_callback)
				break
			await get_tree().create_timer(0.05).timeout
	return await request("init")
func loading_ready() -> Dictionary:
	return await request("ready")
func gameplay_start() -> Dictionary:
	return await request("gameplay.start")
func gameplay_stop() -> Dictionary:
	return await request("gameplay.stop")
func show_interstitial(placement: String, break_type := "next") -> Dictionary:
	return await request("ads.showInterstitial", [{"placement": placement, "breakType": break_type}])
func show_rewarded(placement: String) -> Dictionary:
	return await request("ads.showRewarded", [{"placement": placement}])
func get_inventory() -> Dictionary:
	return await request("purchases.getInventory")

func _exit_tree() -> void:
	if _bridge != null:
		_bridge.detach()
	if _platform_paused:
		get_tree().paused = _was_paused
		AudioServer.set_bus_mute(0, _was_muted)
	_bridge = null
	_callback = null
