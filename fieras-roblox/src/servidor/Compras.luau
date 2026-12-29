--!strict
-- Compras con Robux: recibos que no se cobran doble ni se pierden
local MS: any = game:GetService("MarketplaceService")
local Players = game:GetService("Players")
local RS = game:GetService("RunService")
local rep = game:GetService("ReplicatedStorage")
local E = require(rep.Fieras.Economia)
local C = require(rep.Fieras.Catalogo)
local D = require(script.Parent.Datos)
local X = { aviso = nil :: any, alPoner = nil :: any }
local porId = {}
for _, p in E.Productos do if p.id ~= 0 then porId[p.id] = p end end

function X.entrega(j: any, p: any): boolean
	local d = D.de(j)
	if not d then return false end
	if p.monedas then D.gana(j, p.monedas, 0, true) end
	if p.doble then d.doble = math.max(d.doble or 0, os.time()) + p.doble end
	if p.items then for _, k in p.items do D.da(j, k) end end
	if p.pase then d.pase.premium = true end
	if p.unica then d.unicas[p.clave] = true end
	D.avisa(j)
	if X.aviso then X.aviso(j, "¡Gracias! Recibiste: " .. p.nombre, "oro") end
	return true
end
function X.recibo(r: any): any
	local j = Players:GetPlayerByUserId(r.PlayerId)
	local p = porId[r.ProductId]
	local d = j and D.de(j)
	if not d or not p then return Enum.ProductPurchaseDecision.NotProcessedYet end
	local id = tostring(r.PurchaseId)
	if not d.recibos[id] then
		if not X.entrega(j, p) then return Enum.ProductPurchaseDecision.NotProcessedYet end
		d.recibos[id] = os.time()
		-- conserva solo los últimos 100 recibos
		local l = {}
		for k, t in d.recibos do table.insert(l, { k, t }) end
		if #l > 100 then
			table.sort(l, function(a, b) return a[2] < b[2] end)
			for i = 1, #l - 100 do d.recibos[l[i][1]] = nil end
		end
	end
	if D.guarda(j) then return Enum.ProductPurchaseDecision.PurchaseGranted end
	return Enum.ProductPurchaseDecision.NotProcessedYet
end
function X.pone(j: any, clave: string)
	j:SetAttribute("Pase_" .. clave, true)
	if clave == "B_todo" then for _, u in C.Mejoras do j:SetAttribute("Pase_B_" .. u[1], true) end end
	if string.sub(clave, 1, 2) == "B_" and X.alPoner then X.alPoner(j) end
	local d = D.de(j)
	if not d then return end
	for k, it in C.Items do if it.pase == clave or it.kit == clave then d.tiene[k] = true end end
	D.avisa(j)
end
function X.revisa(j: any)
	for _, p in E.Pases do
		if p.id ~= 0 then
			local ok, si = pcall(function() return MS:UserOwnsGamePassAsync(j.UserId, p.id) end)
			if ok and si then X.pone(j, p.clave) end
		end
	end
end
function X.pide(j: any, clave: string): string?
	local d = D.de(j)
	if not d then return "Espera un momento" end
	for _, p in E.Productos do
		if p.clave == clave then
			if p.unica and d.unicas[clave] then return "Ese paquete solo se compra una vez" end
			if p.pase and d.pase.premium then return "Ya tienes el pase de esta temporada" end
			if p.id ~= 0 then MS:PromptProductPurchase(j, p.id) return nil end
			if RS:IsStudio() then X.entrega(j, p) return "Prueba en Studio: se entregó gratis" end
			return "Próximamente"
		end
	end
	for _, p in E.Pases do
		if p.clave == clave then
			if j:GetAttribute("Pase_" .. clave) then return "Ya lo tienes" end
			if p.id ~= 0 then MS:PromptGamePassPurchase(j, p.id) return nil end
			if RS:IsStudio() then X.pone(j, clave) return "Prueba en Studio: se entregó gratis" end
			return "Próximamente"
		end
	end
	return "Eso no existe"
end
function X.inicia()
	MS.ProcessReceipt = X.recibo
	MS.PromptGamePassPurchaseFinished:Connect(function(j: any, id: number, si: boolean)
		if not si then return end
		for _, p in E.Pases do if p.id == id and id ~= 0 then X.pone(j, p.clave) if X.aviso then X.aviso(j, "¡Gracias! Ya tienes " .. p.nombre, "oro") end end end
	end)
end
return X
