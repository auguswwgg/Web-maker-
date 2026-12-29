-- Junta todo en Fieras4x4.rbxlx:  lune run construye.luau
local fs, r = require("@lune/fs"), require("@lune/roblox")
local I = r.Instance
local g = I.new("DataModel")
local function lee(ruta) return fs.readFile("src/" .. ruta) end
local function carpeta(n, p) local f = I.new("Folder") f.Name = n f.Parent = p return f end
local function mete(dir, padre)
	local l = fs.readDir("src/" .. dir)
	table.sort(l)
	for _, a in l do
		local cl = a:find("%.server%.luau$") and "Script" or a:find("%.client%.luau$") and "LocalScript" or "ModuleScript"
		local s = I.new(cl)
		s.Name = a:gsub("%.server%.luau$", ""):gsub("%.client%.luau$", ""):gsub("%.luau$", "")
		s.Source = lee(dir .. "/" .. a)
		s.Parent = padre
	end
end
local ws = g:GetService("Workspace")
ws.StreamingEnabled = false
ws.Gravity = 130
ws.FallenPartsDestroyHeight = -400
mete("comun", carpeta("Fieras", g:GetService("ReplicatedStorage")))
mete("servidor", carpeta("Fieras", g:GetService("ServerScriptService")))
local sp = g:GetService("StarterPlayer")
local sps = I.new("StarterPlayerScripts")
sps.Parent = sp
mete("cliente", carpeta("Fieras", sps))
local L = g:GetService("Lighting")
L.Technology = r.Enum.Technology.Future
L.ClockTime = 16.2
L.GlobalShadows = true
local P = g:GetService("Players")
P.CharacterAutoLoads = false
fs.writeFile("Fieras4x4.rbxlx", r.serializePlace(g, true))
print("Listo: Fieras4x4.rbxlx")
