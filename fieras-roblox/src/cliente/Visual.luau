--!strict
-- Lo que solo se ve: llantas, estelas, monstruos, monedas girando, noche, explosiones
local Players = game:GetService("Players")
local L: any = game:GetService("Lighting")
local TS = game:GetService("TweenService")
local rep = game:GetService("ReplicatedStorage")
local C = require(rep:WaitForChild("Fieras"):WaitForChild("Catalogo"))
local E = require(rep.Fieras.Economia)
local Modelo = require(rep.Fieras.Modelo)
local Manejo = require(script.Parent.Manejo)
local yo: any = Players.LocalPlayer
local M = { efectos = 1 }
local V, CF, A = Vector3.new, CFrame.new, CFrame.Angles
local autos: { [any]: any } = {}
local locales: any = Instance.new("Folder")
locales.Name, locales.Parent = "SoloAqui", workspace
local rp = RaycastParams.new()
rp.FilterType = Enum.RaycastFilterType.Exclude

local function pieza(tam: Vector3, color: Color3, material: any, forma: any?): any
	local p: any = Instance.new("Part")
	p.Anchored, p.CanCollide, p.CanQuery, p.CanTouch, p.CastShadow = true, false, false, false, false
	p.Size, p.Color, p.Material = tam, color, material
	if forma then p.Shape = forma end
	p.Parent = locales
	return p
end
local meta = pieza(V(400, 7, 7), Color3.fromHex("ffd21f"), Enum.Material.Neon, Enum.PartType.Cylinder)
meta.Transparency = 1

local function toma(m: any): any
	local ch = m:FindFirstChild("Chasis")
	if not ch then return nil end
	local S = C.Items["coche:" .. tostring(m:GetAttribute("Coche"))] or C.Items["coche:chapulin"]
	local a: any = { ch = ch, S = S, r = {}, n = 0, humo = {}, pin = {} }
	for i = 1, 4 do
		local l = m:FindFirstChild("Llanta" .. i)
		local w = l and l:FindFirstChild("Suspension")
		if not w then return nil end
		a.r[i] = { w = w, base = l:GetAttribute("Base"), y = S.S * .6, s = 0, rr = l.Size.Y / 2, z = l:GetAttribute("Base").Z }
	end
	for _, d in ch:GetDescendants() do if d.Name == "Humo" and d:IsA("ParticleEmitter") then table.insert(a.humo, d) end end
	if m:GetAttribute("Anim") then for _, p in m:GetChildren() do if p.Name == "Pintura" then table.insert(a.pin, p) end end end
	a.luz = m:FindFirstChild("Foco") and m.Foco:FindFirstChild("Luz")
	a.abajo = ch:FindFirstChild("Abajo")
	local s: any = Instance.new("Sound")
	s.Name, s.SoundId, s.Looped, s.Volume, s.RollOffMaxDistance, s.RollOffMinDistance = "Motor", E.Sonidos.motor, true, 0, 160, 14
	s.Parent = ch
	s:Play()
	a.motor = s
	return a
end
local function llama(ch: any, S: any, azul: boolean): any -- fuego del nitro en los escapes; azul si es Clase B
	local l = {}
	for _, s in { -1, 1 } do
		local at: any = Instance.new("Attachment")
		at.Position = V(s * S.W * .28, -S.H * .25, S.L / 2 + .3)
		at.Orientation = V(0, 0, 0)
		local p: any = Instance.new("ParticleEmitter")
		p.Texture = "rbxasset://textures/particles/fire_main.dds"
		p.Color = azul and ColorSequence.new(Color3.fromHex("bfe9ff"), Color3.fromHex("1f6bff")) or ColorSequence.new(Color3.fromHex("fff0a0"), Color3.fromHex("ff4a10"))
		p.Size, p.Transparency = NumberSequence.new(1.7, .2), NumberSequence.new(.1, 1)
		p.Lifetime, p.Rate, p.Speed, p.SpreadAngle = NumberRange.new(.12, .26), 70, NumberRange.new(20, 30), Vector2.new(6, 6)
		p.EmissionDirection, p.LightEmission, p.LockedToPart, p.Enabled = Enum.NormalId.Back, 1, true, false
		p.Parent, at.Parent = at, ch
		table.insert(l, p)
	end
	return l
end
local cuadro = 0
local monstruos: { [any]: any } = {}
function M.paso(dt: number)
	cuadro += 1
	local cam: any = workspace.CurrentCamera
	local cp = cam.CFrame.Position
	local cont = workspace:FindFirstChild("Autos")
	local noche = workspace:GetAttribute("Noche") == true
	if not cont then return end
	for _, m in cont:GetChildren() do
		local a = autos[m]
		if not a then a = toma(m) autos[m] = a end
		if a and a.ch.Parent then
			local ch = a.ch
			local mio = m == Manejo.coche and Manejo.fis
			local cf, v = ch.CFrame, ch.AssemblyLinearVelocity
			local av = v:Dot(cf.LookVector)
			local d = (ch.Position - cp).Magnitude
			local derrapa = false
			if d < 380 then
				for i, r in a.r do
					if mio then
						r.y += (mio.ruedas[i].largo or r.y) * 1 - r.y
						derrapa = derrapa or i > 2 and mio.ruedas[i].patina and mio.ruedas[i].toca
					elseif (cuadro + i) % 3 == 0 then
						rp.FilterDescendantsInstances = { m, locales }
						local o = cf * r.base + cf.UpVector * .8
						local h = workspace:Raycast(o, -cf.UpVector * (a.S.S + r.rr + .8), rp)
						local q = h and math.max((h.Position - o).Magnitude - .8 - r.rr, -.3) or a.S.S
						r.y += (q - r.y) * .6
					end
					r.s = (r.s + av * dt / r.rr) % (2 * math.pi)
					local g = i <= 2 and (mio and mio.giro or math.clamp(-ch.AssemblyAngularVelocity.Y * 8 / math.max(math.abs(av), 14), -.5, .5)) or 0
					r.w.C0 = CF(r.base - V(0, r.y, 0)) * A(0, -g, 0) * A(-r.s, 0, 0)
				end
			end
			if not mio then derrapa = math.abs(v:Dot(cf.RightVector)) > 16 end
			for _, h in a.humo do h.Enabled = (derrapa or math.abs(av) > 60 and v.Y < 4) and d < 260 end
			if a.luz then a.luz.Enabled = noche end
			local fuego = mio and mio.usa or not mio and m:GetAttribute("Nitro") == true
			if fuego and not a.fuego then a.fuego = llama(ch, a.S, m:GetAttribute("NitroB") == true) end
			for _, f in a.fuego or {} do f.Enabled = fuego and d < 300 end
			a.motor.PlaybackSpeed = .35 + math.abs(av) / 110
			a.motor.Volume = (.12 + math.min(math.abs(av) / 260, .3)) * M.efectos
			local t = os.clock()
			if a.abajo and m:GetAttribute("Pulso") then a.abajo.Brightness = 2.5 + 2 * math.sin(t * 4) end
			if #a.pin > 0 and cuadro % 4 == 0 and d < 200 then
				local col = m:GetAttribute("Anim") == "arcoiris" and Color3.fromHSV(t * .15 % 1, .85, 1) or Color3.fromHSV(.35 + .3 * math.sin(t * .6 + cf.LookVector.X * 2), .75, .85)
				for _, p in a.pin do p.Color = col end
			end
			if m:GetAttribute("Bomba") then
				if not a.bomba then
					a.bomba = pieza(V(5, 5, 5), Color3.fromHex("15171b"), Enum.Material.Metal, Enum.PartType.Ball)
					a.mecha = pieza(V(1.4, 1.4, 1.4), Color3.fromHex("ff5a1a"), Enum.Material.Neon, Enum.PartType.Ball)
				end
				local q = ch.Position + V(0, a.S.H + a.S.cab[3] + 6 + math.sin(t * 5) * .5, 0)
				a.bomba.CFrame, a.mecha.CFrame = CF(q), CF(q + V(1, 3, 0))
				a.mecha.Size = V(1, 1, 1) * (1.4 + .5 * math.sin(t * 9))
			elseif a.bomba then
				a.bomba:Destroy() a.mecha:Destroy()
				a.bomba, a.mecha = nil, nil
			end
		end
	end
	for m, a in autos do if not m.Parent then if a and a.bomba then a.bomba:Destroy() a.mecha:Destroy() end autos[m] = nil end end
	-- monedas que giran
	for _, n in { "Monedas", "Ronda" } do
		local f = workspace:FindFirstChild(n)
		if f then
			for i, p in f:GetChildren() do
				if (i + cuadro) % 2 == 0 and p:GetAttribute("Gira") and (p.Position - cp).Magnitude < 240 then p.CFrame = CF(p.Position) * A(0, os.clock() * 3, 0)
				elseif p:GetAttribute("Monstruo") and not monstruos[p] then
					local mo = Modelo.monstruo()
					mo.Parent = locales
					local pz = {}
					for _, q in mo:GetChildren() do table.insert(pz, { q, q.CFrame, q.Name }) end
					local s: any = Instance.new("Sound")
					s.SoundId, s.Looped, s.PlaybackSpeed, s.Volume, s.RollOffMaxDistance = E.Sonidos.motor, true, .16, 1.4, 190
					s.Parent = mo.PrimaryPart
					s:Play()
					monstruos[p] = { mo = mo, pz = pz, cf = p.CFrame, t = 0 }
				end
			end
		end
	end
	for p, q in monstruos do
		if not p.Parent then q.mo:Destroy() monstruos[p] = nil else
			local an = p:GetAttribute("Anda") or 0
			q.cf = q.cf:Lerp(p.CFrame, 1 - math.exp(-dt * 11))
			q.t += dt * an * .11
			local s = math.sin(q.t)
			for _, z in q.pz do
				local g = CF()
				local nm = z[3]
				if nm == "BrazoI" or nm == "PiernaD" then g = CF(0, nm == "BrazoI" and 11.4 or 7.4, 0) * A(s * .6, 0, 0) * CF(0, nm == "BrazoI" and -11.4 or -7.4, 0)
				elseif nm == "BrazoD" or nm == "PiernaI" then g = CF(0, nm == "BrazoD" and 11.4 or 7.4, 0) * A(-s * .6, 0, 0) * CF(0, nm == "BrazoD" and -11.4 or -7.4, 0) end
				z[1].CFrame = q.cf * CF(0, math.abs(s) * .5, 0) * g * z[2]
			end
		end
	end
	local mt = yo:GetAttribute("Meta")
	if mt then
		meta.Transparency = .62
		meta.CFrame = CF(mt + V(0, 195, 0)) * A(0, 0, math.pi / 2)
	else meta.Transparency = 1 end
end

local base: any = nil
local function noche()
	local si = workspace:GetAttribute("Noche") == true
	local at, cc = L:FindFirstChildOfClass("Atmosphere"), L:FindFirstChildOfClass("ColorCorrectionEffect")
	if not base then base = { at and at.Density or .3, at and at.Color, at and at.Decay, L.OutdoorAmbient, L.Ambient, L.ClockTime, L.Brightness } end
	local ti = TweenInfo.new(2.5)
	TS:Create(L, ti, { ClockTime = si and 0 or base[6], OutdoorAmbient = si and Color3.fromHex("141a26") or base[4], Ambient = si and Color3.fromHex("0b0e15") or base[5], Brightness = si and .6 or base[7] }):Play()
	if at then TS:Create(at, ti, { Density = si and .56 or base[1], Color = si and Color3.fromHex("1a2230") or base[2], Decay = si and Color3.fromHex("0a0d14") or base[3] }):Play() end
	if cc then TS:Create(cc, ti, { Saturation = si and -.35 or .14, Contrast = si and .16 or .08 }):Play() end
end
function M.inicia()
	workspace:GetAttributeChangedSignal("Noche"):Connect(noche)
	if workspace:GetAttribute("Noche") then noche() end
end
function M.suena(n: string, tono: number?, vol: number?)
	local id = (E.Sonidos :: any)[n]
	if not id or id == "" or M.efectos <= 0 then return end
	local s: any = Instance.new("Sound")
	s.SoundId, s.Volume, s.PlaybackSpeed, s.PlayOnRemove = id, (vol or .6) * M.efectos, tono or 1, false
	s.Parent = workspace.CurrentCamera
	s:Play()
	task.delay(3, function() s:Destroy() end)
end
function M.efecto(n: string, p: Vector3, festejo: string?)
	local it = C.Items["festejo:" .. tostring(festejo)] :: any
	local cerca = (p - (workspace.CurrentCamera :: any).CFrame.Position).Magnitude
	if n == "explosion" then
		local e: any = Instance.new("Explosion")
		e.BlastPressure, e.BlastRadius, e.DestroyJointRadiusPercent, e.Position, e.Parent = 0, 18, 0, p, workspace
		M.suena("explosion", 1, 1)
		if cerca < 150 then Manejo.sacude = 1 end
	else
		local b = pieza(V(1, 1, 1), Color3.new(1, 1, 1), Enum.Material.SmoothPlastic)
		b.Transparency, b.Position = 1, p + V(0, 3, 0)
		local cols = it and it.color and { it.color } or n == "chispa" and { Color3.fromHex("ffd21f") } or { Color3.fromHex("ff3b2a"), Color3.fromHex("ffd21f"), Color3.fromHex("2fa8ff"), Color3.fromHex("39ff6a"), Color3.fromHex("ff3fb4") }
		for _, c in cols do
			local pe: any = Instance.new("ParticleEmitter")
			pe.Color, pe.Size, pe.Lifetime, pe.Speed, pe.SpreadAngle, pe.Acceleration = ColorSequence.new(c), NumberSequence.new(n == "chispa" and .5 or 1.3, .2), NumberRange.new(.8, 1.8), NumberRange.new(18, 46), Vector2.new(65, 65), V(0, -45, 0)
			pe.Rate, pe.LightEmission, pe.Rotation = 0, .5, NumberRange.new(0, 360)
			pe.Parent = b
			pe:Emit(math.floor(90 / #cols))
		end
		task.delay(3, function() b:Destroy() end)
		M.suena(n == "chispa" and "golpe" or "moneda", n == "chispa" and 1 or .7, .7)
	end
end
function M.susto()
	local mo = Modelo.monstruo()
	mo.Parent = locales
	local cam: any = workspace.CurrentCamera
	Manejo.sacude = 1.2
	M.suena("explosion", .5, 1.2)
	M.suena("golpe", .3, 1.2)
	local t0 = os.clock()
	while os.clock() - t0 < 1 do
		local k = os.clock() - t0
		mo:PivotTo(cam.CFrame * CF(math.sin(k * 40) * .06, -4.7, -math.max(6.4 - k * 14, 4.4) - .5) * A(0, math.pi, 0))
		task.wait()
	end
	mo:Destroy()
end
return M
