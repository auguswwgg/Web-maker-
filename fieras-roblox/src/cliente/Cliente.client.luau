--!strict
local Players = game:GetService("Players")
local RS = game:GetService("RunService")
local UIS: any = game:GetService("UserInputService")
local SG: any = game:GetService("StarterGui")
local GS: any = game:GetService("GuiService")
local rep = game:GetService("ReplicatedStorage")
local yo: any = Players.LocalPlayer
local red: any = rep:WaitForChild("Red")
local E = require(rep:WaitForChild("Fieras"):WaitForChild("Economia"))
local Manejo = require(script.Parent:WaitForChild("Manejo"))
local Visual = require(script.Parent:WaitForChild("Visual"))
local UI = require(script.Parent:WaitForChild("Interfaz"))
UI.pide = function(...)
	local ok, a, b, c = pcall(function(...) return red.Accion:InvokeServer(...) end, ...)
	if not ok then return false, "Sin conexión con el servidor" end
	return a, b, c
end
Manejo.alNitro = function(si) red.Nitro:FireServer(si) if si then Visual.suena("explosion", 2, .35) end end
UI.claxon = function() red.Claxon:FireServer() end
red.Datos.OnClientEvent:Connect(UI.recibe)
red.Ronda.OnClientEvent:Connect(UI.rondaCambia)
red.Aviso.OnClientEvent:Connect(UI.aviso)
red.Efecto.OnClientEvent:Connect(Visual.efecto)
red.Susto.OnClientEvent:Connect(Visual.susto)
red.Sonido.OnClientEvent:Connect(function(s) Visual.suena(s, 1.2, .45) end)
Visual.inicia()
pcall(function() GS.TouchControlsEnabled = false end)
task.spawn(function() for _ = 1, 10 do if pcall(function() SG:SetCore("ResetButtonCallback", false) end) then break end task.wait(1) end end)
pcall(function() SG:SetCoreGuiEnabled(Enum.CoreGuiType.Backpack, false) SG:SetCoreGuiEnabled(Enum.CoreGuiType.Health, false) end)
-- nadie se baja del coche
local function personaje(p: any)
	local h = p:WaitForChild("Humanoid")
	h:SetStateEnabled(Enum.HumanoidStateType.Jumping, false)
end
yo.CharacterAdded:Connect(personaje)
if yo.Character then task.spawn(personaje, yo.Character) end
UIS.InputBegan:Connect(function(i: any, usado: boolean)
	if usado and i.UserInputType == Enum.UserInputType.Keyboard then return end
	local k, K = i.KeyCode, Enum.KeyCode
	if k == K.R or k == K.ButtonY then Manejo.volver() elseif k == K.C or k == K.ButtonB then UI.vista() elseif k == K.H or k == K.ButtonX then UI.claxon() end
end)
if E.Sonidos.musica ~= "" then
	local s: any = Instance.new("Sound")
	s.SoundId, s.Looped, s.Volume, s.Parent = E.Sonidos.musica, true, .25, game:GetService("SoundService")
	UI.musica = s
	UI.aplica()
	s:Play()
end
RS:BindToRenderStep("Fieras", Enum.RenderPriority.Camera.Value + 1, function(dt)
	Manejo.camara(dt)
	Visual.paso(dt)
	UI.paso()
end)
