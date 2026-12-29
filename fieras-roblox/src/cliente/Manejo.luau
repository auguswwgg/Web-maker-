--!strict
-- Controles (teclado, control, táctil), física de tu coche y cámara
local Players = game:GetService("Players")
local UIS: any = game:GetService("UserInputService")
local RS = game:GetService("RunService")
local rep = game:GetService("ReplicatedStorage")
local C = require(rep:WaitForChild("Fieras"):WaitForChild("Catalogo"))
local F = require(rep.Fieras.Fisica)
local yo: any = Players.LocalPlayer
local M = { coche = nil :: any, fis = nil :: any, toque = { izq = false, der = false, gas = false, freno = false, mano = false, nitro = false }, sens = 1, vista = 1, vel = 0, sacude = 0, menu = false, entrada = { gas = 0, giro = 0, mano = false, nitro = false }, alNitro = nil :: any }
local V = Vector3.new
local params = RaycastParams.new()
params.FilterType = Enum.RaycastFilterType.Exclude
params.IgnoreWater = true
local function rayo(o: Vector3, d: Vector3) return workspace:Raycast(o, d, params) end
M.params = params

local function tecla(...): boolean
	for _, k in { ... } do if UIS:IsKeyDown(k) then return true end end
	return false
end
local palanca = { x = 0, gas = 0, freno = 0 }
UIS.InputChanged:Connect(function(i: any)
	if i.KeyCode == Enum.KeyCode.Thumbstick1 then palanca.x = math.abs(i.Position.X) > .12 and i.Position.X or 0
	elseif i.KeyCode == Enum.KeyCode.ButtonR2 then palanca.gas = i.Position.Z
	elseif i.KeyCode == Enum.KeyCode.ButtonL2 then palanca.freno = i.Position.Z end
end)
UIS.InputEnded:Connect(function(i: any)
	if i.KeyCode == Enum.KeyCode.Thumbstick1 then palanca.x = 0 elseif i.KeyCode == Enum.KeyCode.ButtonR2 then palanca.gas = 0 elseif i.KeyCode == Enum.KeyCode.ButtonL2 then palanca.freno = 0 end
end)
function M.lee()
	local K, t, e = Enum.KeyCode, M.toque, M.entrada
	if UIS:GetFocusedTextBox() then e.gas, e.giro, e.mano, e.nitro = 0, 0, false, false return e end
	local g = ((tecla(K.D, K.Right) or t.der) and 1 or 0) - ((tecla(K.A, K.Left) or t.izq) and 1 or 0)
	if g == 0 then g = palanca.x end
	e.giro = math.clamp(g * math.clamp(.55 + M.sens * .45, .55, 1.3), -1.3, 1.3)
	e.gas = math.clamp(((tecla(K.W, K.Up) or t.gas) and 1 or palanca.gas) - ((tecla(K.S, K.Down) or t.freno) and 1 or palanca.freno), -1, 1)
	e.mano = tecla(K.Space, K.ButtonA) or t.mano
	e.nitro = tecla(K.LeftShift, K.RightShift, K.ButtonR1) or t.nitro
	return e
end
function M.busca()
	local au = workspace:FindFirstChild("Autos")
	if not au then return end
	for _, m in au:GetChildren() do
		if m:GetAttribute("Dueno") == yo.UserId and m ~= M.coche and m:FindFirstChild("Chasis") then
			M.coche = m
			local S = C.Items["coche:" .. tostring(m:GetAttribute("Coche"))] or C.Items["coche:chapulin"]
			local mej = {}
			for _, u in C.Mejoras do mej[u[1]] = m:GetAttribute("M_" .. u[1]) or 0 end
			M.fis = F.nuevo(m.Chasis, S, mej, workspace.Gravity, rayo)
			M.spec = S
			params.FilterDescendantsInstances = { m, yo.Character }
		end
	end
	if M.coche and not M.coche.Parent then M.coche, M.fis = nil, nil end
end
local rescate, quieto = 0, 0
function M.volver()
	local m = M.coche
	if not m or m:GetAttribute("Fijo") or os.clock() - rescate < 1.5 then return end
	rescate = os.clock()
	local ch = m.Chasis
	local f = ch.CFrame.LookVector * V(1, 0, 1)
	f = f.Magnitude > .05 and f.Unit or V(0, 0, -1)
	local p = ch.Position + V(0, 6, 0)
	ch.AssemblyLinearVelocity, ch.AssemblyAngularVelocity = V(0, 0, 0), V(0, 0, 0)
	m:PivotTo(CFrame.lookAt(p, p + f))
end
RS.PreSimulation:Connect(function(dt: number)
	M.busca()
	local m, c = M.coche, M.fis
	if not m or not c or not c.chasis.Parent then M.vel = 0 return end
	local e = M.lee()
	if c.chasis.Anchored or m:GetAttribute("Fijo") then M.vel = 0 return end
	c.grav = workspace.Gravity
	local antes = c.usa
	M.vel = F.paso(c, e, dt)
	if antes ~= c.usa and M.alNitro then M.alNitro(c.usa) end
	-- volteado y parado: se endereza solo
	quieto = (c.chasis.CFrame.UpVector.Y < .25 and c.chasis.AssemblyLinearVelocity.Magnitude < 9) and quieto + dt or 0
	if quieto > 1.6 then quieto = 0 M.volver() end
end)

local cam: any = workspace.CurrentCamera
local giro, fov = V(0, 0, -1), 0
function M.camara(dt: number)
	cam = workspace.CurrentCamera
	local m = M.coche
	if not m or not m:FindFirstChild("Chasis") then return end
	cam.CameraType = Enum.CameraType.Scriptable
	local ch = m.Chasis
	local cf = ch.CFrame
	local S = M.spec
	local rapido = math.clamp(math.abs(M.vel) / 170, 0, 1)
	M.sacude = math.max(0, M.sacude - dt * 1.6)
	local sx = V(math.noise(os.clock() * 17, 1), math.noise(os.clock() * 17, 9), 0) * M.sacude * 2
	if M.vista == 2 then
		cam.CFrame = cf * CFrame.new(V(0, S.H / 2 + S.cab[3] * .62, S.cab[1] + .3) + sx * .2)
		cam.FieldOfView = 78 + rapido * 12
		return
	end
	local f = cf.LookVector * V(1, 0, 1)
	local v = ch.AssemblyLinearVelocity * V(1, 0, 1)
	if v.Magnitude > 22 and v:Dot(f) > 0 then f = f.Unit * .6 + v.Unit * .4 end
	if f.Magnitude > .05 then
		giro = giro:Lerp(f.Unit, 1 - math.exp(-dt * 5.5))
		giro = giro.Magnitude > .05 and giro.Unit or f.Unit
	end
	local lejos = M.vista == 3 and 1.6 or 1
	local ojo = cf.Position - giro * (S.L * 1.25 + 9 + rapido * 3) * lejos + V(0, (S.H + S.cab[3] + 5.5) * lejos, 0)
	local mira = cf.Position + V(0, S.H * .5 + 3, 0) + giro * 7
	local h = rayo(mira, ojo - mira)
	if h then ojo = h.Position + (mira - ojo).Unit * 1.2 end
	cam.CFrame = CFrame.lookAt(ojo + sx, mira + sx)
	fov += ((M.fis and M.fis.usa and 12 or 0) - fov) * (1 - math.exp(-dt * 6))
	cam.FieldOfView = 68 + rapido * 16 + fov
end
return M
